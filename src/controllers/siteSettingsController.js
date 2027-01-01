const supabase = require('../config/supabaseClient');
const { uploadSiteImage, deleteImage } = require('../utils/r2Storage');

// site_settings is a singleton table (id = 1, enforced by a CHECK
// constraint) — see sql/2026-08-29_create_site_settings.sql.
const SETTINGS_ID = 1;

async function fetchSettingsRow() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', SETTINGS_ID)
    .single();
  if (error) throw { status: 400, message: error.message };
  return data;
}

// GET /settings/hero-image — authenticated, any role. Returns the full row
// (including the storage key) since this is only reachable by logged-in
// staff, not the public.
const getHeroImage = async (req, res, next) => {
  try {
    const data = await fetchSettingsRow();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /public/hero-image — unauthenticated. Exposes only the URL, matching
// how publicProductsController limits which columns reach the storefront.
const getPublicHeroImage = async (req, res, next) => {
  try {
    const data = await fetchSettingsRow();
    res.json({ success: true, data: { url: data.hero_image_url } });
  } catch (err) {
    next(err);
  }
};

// POST /settings/hero-image (multipart/form-data, field "image", single
// file) — admin/superadmin only. Replaces whatever hero image is set.
const uploadHeroImage = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) throw { status: 400, message: 'An image file is required (field name: image)' };

    const previous = await fetchSettingsRow();

    const { key, url } = await uploadSiteImage('hero', file);

    const { data, error } = await supabase
      .from('site_settings')
      .update({ hero_image_url: url, hero_image_storage_key: key, updated_at: new Date().toISOString() })
      .eq('id', SETTINGS_ID)
      .select()
      .single();

    if (error) {
      // Best-effort cleanup so a failed update doesn't orphan the R2 object.
      await deleteImage(key).catch(() => {});
      throw { status: 400, message: error.message };
    }

    if (previous.hero_image_storage_key) {
      await deleteImage(previous.hero_image_storage_key).catch(() => {});
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /settings/hero-image/select (JSON body { imageId }) — admin/
// superadmin only. Points the hero image at an existing product_images row
// instead of uploading a new file. Deliberately leaves
// hero_image_storage_key null: that R2 object belongs to a product's own
// gallery, so this setting must never delete it (see uploadHeroImage /
// deleteHeroImage, which only ever delete a storage key they set here).
const selectHeroImage = async (req, res, next) => {
  try {
    const { imageId } = req.body;
    if (!imageId) throw { status: 400, message: 'imageId is required' };

    const { data: image, error: imageError } = await supabase
      .from('product_images')
      .select('url')
      .eq('id', imageId)
      .single();
    if (imageError || !image) throw { status: 404, message: 'Product image not found' };

    const previous = await fetchSettingsRow();

    const { data, error } = await supabase
      .from('site_settings')
      .update({ hero_image_url: image.url, hero_image_storage_key: null, updated_at: new Date().toISOString() })
      .eq('id', SETTINGS_ID)
      .select()
      .single();

    if (error) throw { status: 400, message: error.message };

    if (previous.hero_image_storage_key) {
      await deleteImage(previous.hero_image_storage_key).catch(() => {});
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// DELETE /settings/hero-image — admin/superadmin only. Clears the setting.
const deleteHeroImage = async (req, res, next) => {
  try {
    const previous = await fetchSettingsRow();

    const { data, error } = await supabase
      .from('site_settings')
      .update({ hero_image_url: null, hero_image_storage_key: null, updated_at: new Date().toISOString() })
      .eq('id', SETTINGS_ID)
      .select()
      .single();

    if (error) throw { status: 400, message: error.message };

    if (previous.hero_image_storage_key) {
      await deleteImage(previous.hero_image_storage_key).catch(() => {});
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Whether the storefront Transactions section is switched on. Defaults to ON
// when the column isn't there yet (SQL not run) or the read fails, so a
// missing migration never hides content by accident.
async function isTransactionsSectionOn() {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('show_transactions')
      .eq('id', SETTINGS_ID)
      .single();
    if (error || !data) return true;
    return data.show_transactions !== false;
  } catch {
    return true;
  }
}

// GET /settings/transactions-section — authenticated, any role.
const getTransactionsSection = async (req, res, next) => {
  try {
    res.json({ success: true, data: { enabled: await isTransactionsSectionOn() } });
  } catch (err) {
    next(err);
  }
};

// PUT /settings/transactions-section { enabled: boolean } — admin/superadmin.
const setTransactionsSection = async (req, res, next) => {
  try {
    const { enabled } = req.body || {};
    if (typeof enabled !== 'boolean') throw { status: 400, message: 'enabled must be true or false.' };

    const { data, error } = await supabase
      .from('site_settings')
      .update({ show_transactions: enabled, updated_at: new Date().toISOString() })
      .eq('id', SETTINGS_ID)
      .select('show_transactions')
      .single();
    if (error) {
      const missing = /show_transactions/i.test(error.message || '');
      throw {
        status: missing ? 500 : 400,
        message: missing
          ? 'The database is missing the show_transactions column. Run sql/2027-01-02_add_show_transactions_setting.sql in Supabase first.'
          : error.message,
      };
    }
    res.json({ success: true, data: { enabled: data.show_transactions !== false } });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHeroImage,
  getPublicHeroImage,
  uploadHeroImage,
  selectHeroImage,
  deleteHeroImage,
  isTransactionsSectionOn,
  getTransactionsSection,
  setTransactionsSection,
};

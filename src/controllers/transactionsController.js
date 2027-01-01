const supabase = require('../config/supabaseClient');
const { sniffImage } = require('../utils/proofStorage');
const { uploadSiteImage, deleteImage } = require('../utils/r2Storage');
const { isTransactionsSectionOn } = require('./siteSettingsController');

// Transactions shown on the storefront (home-page carousel and the matching
// watch's page). Written from the admin only; the public side reads published
// rows. See sql/2027-01-01_create_shop_transactions.sql.

const TABLE = 'shop_transactions';
const TITLE_MAX = 80;
const CAPTION_MAX = 600;
const PUBLIC_LIMIT = 60;
const ADMIN_SELECT = '*, products(product_name, model_no)';
const PUBLIC_SELECT = 'id, title, caption, image_url, product_id, transacted_on, created_at, products(product_name)';

const isRealDate = (text) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
};

// Pure: request body -> { fields } | { error }. Only the fields that are
// present are returned, so the same function serves create and update.
function parseTransaction(body, { requireTitle = true } = {}) {
  const input = body && typeof body === 'object' ? body : {};
  const fields = {};

  if (input.title !== undefined || requireTitle) {
    if (typeof input.title !== 'string') return { error: 'A title is required.' };
    const title = input.title.replace(/\s+/g, ' ').trim();
    if (!title) return { error: 'A title is required.' };
    if (title.length > TITLE_MAX) return { error: `Title must be ${TITLE_MAX} characters or fewer.` };
    fields.title = title;
  }

  if (input.caption !== undefined) {
    if (input.caption !== null && typeof input.caption !== 'string') return { error: 'Invalid caption.' };
    const caption = String(input.caption ?? '').replace(/\r\n/g, '\n').trim();
    if (caption.length > CAPTION_MAX) return { error: `Caption must be ${CAPTION_MAX} characters or fewer.` };
    fields.caption = caption;
  }

  if (input.product_id !== undefined) {
    if (input.product_id === null || input.product_id === '') {
      fields.product_id = null;
    } else {
      const id = Number(input.product_id);
      if (!Number.isInteger(id) || id <= 0) return { error: 'Invalid product.' };
      fields.product_id = id;
    }
  }

  if (input.transacted_on !== undefined) {
    if (input.transacted_on === null || input.transacted_on === '') {
      fields.transacted_on = null;
    } else if (typeof input.transacted_on === 'string' && isRealDate(input.transacted_on)) {
      fields.transacted_on = input.transacted_on;
    } else {
      return { error: 'Invalid date.' };
    }
  }

  if (input.is_published !== undefined) {
    if (typeof input.is_published !== 'boolean') return { error: 'Invalid published setting.' };
    fields.is_published = input.is_published;
  }

  return { fields };
}

// multipart: JSON in the `transaction` field, photo in `image`. Plain JSON works too.
function readBody(req) {
  const raw = req.body?.transaction;
  if (typeof raw !== 'string') return req.body;
  try {
    return JSON.parse(raw);
  } catch {
    throw { status: 400, message: 'Invalid request.' };
  }
}

// Checks the bytes really are a photo (not just a name or type the sender claims).
function checkImage(file) {
  if (!sniffImage(file.buffer)) throw { status: 400, message: 'The photo must be a JPG, PNG or WebP image.' };
}

async function assertProductExists(productId) {
  if (productId == null) return;
  const { data, error } = await supabase.from('products').select('id').eq('id', productId).maybeSingle();
  if (error) throw { status: 400, message: error.message };
  if (!data) throw { status: 400, message: 'That product does not exist.' };
}

const toAdmin = (row) => ({
  id: row.id,
  title: row.title,
  caption: row.caption,
  image_url: row.image_url,
  product_id: row.product_id,
  product_name: row.products?.product_name ?? null,
  model_no: row.products?.model_no ?? null,
  transacted_on: row.transacted_on,
  is_published: row.is_published,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

const toPublic = (row) => ({
  id: row.id,
  title: row.title,
  caption: row.caption,
  image_url: row.image_url,
  product_id: row.product_id,
  product_name: row.products?.product_name ?? null,
  transacted_on: row.transacted_on,
});

// GET /api/public/transactions — published only, newest first.
const getPublicTransactions = async (req, res, next) => {
  try {
    // Switched off in Settings: send nothing, so every Transactions section
    // and link on the storefront hides itself.
    if (!(await isTransactionsSectionOn())) return res.json({ success: true, data: [] });

    const { data, error } = await supabase
      .from(TABLE)
      .select(PUBLIC_SELECT)
      .eq('is_published', true)
      .order('transacted_on', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(PUBLIC_LIMIT);
    if (error) throw { status: 400, message: error.message };
    res.json({ success: true, data: data.map(toPublic) });
  } catch (err) {
    next(err);
  }
};

// GET /api/transactions — admin: every entry, published or not.
const listTransactions = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(ADMIN_SELECT)
      .order('created_at', { ascending: false });
    if (error) throw { status: 400, message: error.message };
    res.json({ success: true, data: data.map(toAdmin) });
  } catch (err) {
    next(err);
  }
};

// POST /api/transactions (multipart: `transaction` JSON + `image` photo).
const createTransaction = async (req, res, next) => {
  let uploadedKey = null;
  try {
    const parsed = parseTransaction(readBody(req));
    if (parsed.error) throw { status: 400, message: parsed.error };
    if (!req.file) throw { status: 400, message: 'A photo is required.' };
    checkImage(req.file);
    await assertProductExists(parsed.fields.product_id);

    const { key, url } = await uploadSiteImage('transactions', req.file);
    uploadedKey = key;

    const { data, error } = await supabase
      .from(TABLE)
      .insert({ ...parsed.fields, image_url: url, image_storage_key: key })
      .select(ADMIN_SELECT)
      .single();
    if (error) throw { status: 400, message: error.message };
    res.status(201).json({ success: true, data: toAdmin(data) });
  } catch (err) {
    // Don't leave a photo behind for a row that was never saved.
    if (uploadedKey) await deleteImage(uploadedKey).catch(() => {});
    next(err);
  }
};

// PUT /api/transactions/:id — change any fields; a new `image` replaces the photo.
const updateTransaction = async (req, res, next) => {
  let uploadedKey = null;
  try {
    const { id } = req.params;
    const parsed = parseTransaction(readBody(req), { requireTitle: false });
    if (parsed.error) throw { status: 400, message: parsed.error };

    const { data: existing, error: findError } = await supabase.from(TABLE).select('id, image_storage_key').eq('id', id).maybeSingle();
    if (findError) throw { status: 400, message: findError.message };
    if (!existing) throw { status: 404, message: 'Transaction not found' };

    await assertProductExists(parsed.fields.product_id);

    const changes = { ...parsed.fields, updated_at: new Date().toISOString() };
    if (req.file) {
      checkImage(req.file);
      const { key, url } = await uploadSiteImage('transactions', req.file);
      uploadedKey = key;
      changes.image_url = url;
      changes.image_storage_key = key;
    }

    const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select(ADMIN_SELECT).single();
    if (error) throw { status: 400, message: error.message };

    if (uploadedKey && existing.image_storage_key) await deleteImage(existing.image_storage_key).catch(() => {});
    res.json({ success: true, data: toAdmin(data) });
  } catch (err) {
    if (uploadedKey) await deleteImage(uploadedKey).catch(() => {});
    next(err);
  }
};

// DELETE /api/transactions/:id — removes the entry and its photo.
const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: existing, error: findError } = await supabase.from(TABLE).select('id, image_storage_key').eq('id', id).maybeSingle();
    if (findError) throw { status: 400, message: findError.message };
    if (!existing) throw { status: 404, message: 'Transaction not found' };

    const { error } = await supabase.from(TABLE).delete().eq('id', id);
    if (error) throw { status: 400, message: error.message };
    if (existing.image_storage_key) await deleteImage(existing.image_storage_key).catch(() => {});
    res.json({ success: true, data: { id: existing.id } });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  parseTransaction,
  getPublicTransactions,
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};

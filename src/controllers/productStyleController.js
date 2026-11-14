const supabase = require('../config/supabaseClient');
const { validateStyleProfile } = require('../utils/styleVocab');

const COLUMNS = [
  'product_id', 'case_finish', 'dial_color', 'strap_type', 'case_width_mm',
  'lug_to_lug_mm', 'lug_width_mm', 'occasion_tags', 'style_tags',
  'contrast_tags', 'is_published', 'updated_at',
].join(', ');

// Admin read: always 200 — `data: null` means "no style profile yet", which
// is a normal state for a product, not an error.
const getStyleProfile = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('product_style_profiles')
      .select(COLUMNS)
      .eq('product_id', req.params.id)
      .maybeSingle();
    if (error) throw { status: 400, message: error.message };
    res.json({ success: true, data: data ?? null });
  } catch (err) {
    next(err);
  }
};

// Create-or-replace the single style profile for a product.
const upsertStyleProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { value, errors } = validateStyleProfile(req.body);
    if (errors.length) {
      throw { status: 400, message: errors.map((e) => e.message).join('; '), errors };
    }

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('id', id)
      .maybeSingle();
    if (productError) throw { status: 400, message: productError.message };
    if (!product) throw { status: 404, message: 'Product not found' };

    const { data, error } = await supabase
      .from('product_style_profiles')
      .upsert({ ...value, product_id: product.id, updated_at: new Date().toISOString() }, { onConflict: 'product_id' })
      .select(COLUMNS)
      .single();
    if (error) throw { status: 400, message: error.message };

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const deleteStyleProfile = async (req, res, next) => {
  try {
    const { error } = await supabase.from('product_style_profiles').delete().eq('product_id', req.params.id);
    if (error) throw { status: 400, message: error.message };
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStyleProfile, upsertStyleProfile, deleteStyleProfile };

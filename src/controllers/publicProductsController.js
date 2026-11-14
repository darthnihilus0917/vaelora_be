const supabase = require('../config/supabaseClient');

// Public catalog fields only. Never add average_acquisition_price,
// available_inventory_cost, or any other cost/margin field here — this
// response is genuinely anonymous, no auth check at all (see publicRoutes.js).
const PRODUCT_SELECT = [
  'id',
  'sku',
  'brand',
  'model_no',
  'product_name',
  'condition_label',
  'movement_type',
  'case_size',
  'gender_label',
  'description',
  'created_at',
  'categories(name)',
  'product_images(url, is_default, sort_order)',
].join(', ');

// Style Studio metadata. Published rows only, and only the fields the storefront
// needs — never an unpublished draft. Fetched separately (not embedded in the
// products select) and allowed to fail soft: if the table is missing or the
// query errors, the catalog still loads, just without style data.
const STYLE_SELECT = [
  'product_id', 'case_finish', 'dial_color', 'strap_type', 'case_width_mm',
  'lug_to_lug_mm', 'lug_width_mm', 'occasion_tags', 'style_tags', 'contrast_tags',
].join(', ');

function mapStyle(row) {
  if (!row) return null;
  return {
    case_finish: row.case_finish ?? null,
    dial_color: row.dial_color ?? null,
    strap_type: row.strap_type ?? null,
    case_width_mm: row.case_width_mm === null || row.case_width_mm === undefined ? null : Number(row.case_width_mm),
    lug_to_lug_mm: row.lug_to_lug_mm === null || row.lug_to_lug_mm === undefined ? null : Number(row.lug_to_lug_mm),
    lug_width_mm: row.lug_width_mm === null || row.lug_width_mm === undefined ? null : Number(row.lug_width_mm),
    occasion_tags: row.occasion_tags ?? [],
    style_tags: row.style_tags ?? [],
    contrast_tags: row.contrast_tags ?? [],
  };
}

async function fetchPublishedStyles(productIds) {
  if (productIds.length === 0) return new Map();
  const { data, error } = await supabase
    .from('product_style_profiles')
    .select(STYLE_SELECT)
    .in('product_id', productIds)
    .eq('is_published', true);
  if (error) {
    console.error('Style profiles unavailable:', error.message);
    return new Map();
  }
  return new Map(data.map((row) => [row.product_id, mapStyle(row)]));
}

function mapProduct(product, stock, style) {
  const images = (product.product_images || [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(({ url, is_default, sort_order }) => ({ url, is_default, sort_order }));

  return {
    id: product.id,
    sku: product.sku,
    name: product.product_name,
    brand: product.brand,
    model_no: product.model_no,
    category: product.categories?.name ?? null,
    condition_label: product.condition_label ?? null,
    movement_type: product.movement_type ?? null,
    case_size: product.case_size ?? null,
    gender_label: product.gender_label ?? null,
    description: product.description ?? null,
    price: stock ? Number(stock.average_current_selling_price) : null,
    // Units currently available (>0 for anything this endpoint returns) — lets
    // the storefront say "Only 1 available". Not a cost/margin field.
    available_quantity: stock ? Number(stock.available_quantity) : null,
    images,
    style: style ?? null,
    created_at: product.created_at,
  };
}

// "In stock" is computed from product_stock_summary (already aggregates
// inventory_items by status) rather than querying inventory_items directly.
//
// Deliberately NOT filtering on is_discontinued: that flag means "we won't
// reorder this model," not "stop selling what's left" — a discontinued
// product with real available_quantity is still physically sellable stock,
// and hiding it here just makes it undead inventory nobody can buy. Stock
// alone (available_quantity > 0, checked below) is the only gate; once the
// last unit sells, it drops out of this list on its own.
const getAll = async (req, res, next) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT);
    if (error) throw { status: 400, message: error.message };

    const { data: stockRows, error: stockError } = await supabase
      .from('product_stock_summary')
      .select('product_id, available_quantity, average_current_selling_price')
      .gt('available_quantity', 0);
    if (stockError) throw { status: 400, message: stockError.message };

    const stockByProduct = new Map(stockRows.map((row) => [row.product_id, row]));

    const inStock = products.filter((product) => stockByProduct.has(product.id));
    const styles = await fetchPublishedStyles(inStock.map((product) => product.id));
    const data = inStock.map((product) => mapProduct(product, stockByProduct.get(product.id), styles.get(product.id)));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// 404 (not just "no stock") for sold-out or nonexistent ids — a delisted
// product shouldn't resolve to a page that confirms it ever existed. Not
// gated on is_discontinued for the same reason as getAll above — a
// discontinued product with real stock is still a valid page to land on.
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: product, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('id', id)
      .single();
    if (error || !product) throw { status: 404, message: 'Product not found' };

    const { data: stock, error: stockError } = await supabase
      .from('product_stock_summary')
      .select('product_id, available_quantity, average_current_selling_price')
      .eq('product_id', id)
      .maybeSingle();
    if (stockError) throw { status: 400, message: stockError.message };

    if (!stock || !stock.available_quantity || stock.available_quantity <= 0) {
      throw { status: 404, message: 'Product not found' };
    }

    const styles = await fetchPublishedStyles([product.id]);
    res.json({ success: true, data: mapProduct(product, stock, styles.get(product.id)) });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById };

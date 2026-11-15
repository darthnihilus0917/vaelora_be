const supabase = require('../config/supabaseClient');

// The Vaelora Guide (educational Watch Guide + Perfume Guide). Fully anonymous,
// like the rest of /api/public. Visibility rule, enforced here and nowhere
// else trusted: an entry is public only when the entry AND its category are
// 'published' AND its image is 'approved'. Drafts, archived rows and
// unreviewed images never leave this file.

const MODULES = ['watch-guide', 'perfume-guide'];
const SLUG_RE = /^[a-z0-9-]{1,80}$/;
const PUBLIC_URL = String(process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '');

const assetUrl = (key) => (PUBLIC_URL && key ? `${PUBLIC_URL}/${key}` : null);

function shapeAsset(asset) {
  if (!asset || asset.review_status !== 'approved') return null;
  const url = assetUrl(asset.object_key);
  if (!url) return null;
  return {
    url,
    alt: asset.alt_text,
    width: asset.width ?? null,
    height: asset.height ?? null,
    media_type: asset.media_type,
  };
}

const bySort = (a, b) => (a.sort_order - b.sort_order) || String(a.slug).localeCompare(String(b.slug));

// Pure: raw category rows (with embedded entries/assets) -> public tree.
function shapeTree(rows) {
  const out = {};
  for (const m of MODULES) out[m] = [];
  for (const cat of rows || []) {
    if (cat.status !== 'published' || !out[cat.module]) continue;
    const entries = (cat.guide_entries || [])
      .filter((e) => e.status === 'published')
      .map((e) => ({ e, asset: shapeAsset(e.guide_assets) }))
      .filter((x) => x.asset)
      .sort((a, b) => bySort(a.e, b.e))
      .map(({ e, asset }) => ({ slug: e.slug, title: e.title, summary: e.summary, asset }));
    if (entries.length === 0) continue; // never expose an empty category as "done"
    out[cat.module].push({ slug: cat.slug, title: cat.title, summary: cat.summary, sort_order: cat.sort_order, entries });
  }
  for (const m of MODULES) out[m].sort(bySort);
  return out;
}

async function getTree(req, res) {
  try {
    const { data, error } = await supabase
      .from('guide_categories')
      .select('module, slug, title, summary, sort_order, status, guide_entries(slug, title, summary, sort_order, status, guide_assets(object_key, media_type, width, height, alt_text, review_status))')
      .eq('status', 'published');
    if (error) throw error;
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ data: shapeTree(data) });
  } catch (err) {
    console.error('guides tree failed:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getEntry(req, res) {
  const { module, category, slug } = req.params;
  if (!MODULES.includes(module) || !SLUG_RE.test(category) || !SLUG_RE.test(slug)) {
    return res.status(400).json({ error: 'Invalid parameters' });
  }
  try {
    const { data: cat, error } = await supabase
      .from('guide_categories')
      .select('id, module, slug, title, status')
      .eq('module', module)
      .eq('slug', category)
      .eq('status', 'published')
      .maybeSingle();
    if (error) throw error;
    if (!cat) return res.status(404).json({ error: 'Not found' });

    const { data: rows, error: entriesError } = await supabase
      .from('guide_entries')
      .select('slug, title, summary, body_markdown, seo_title, seo_description, sort_order, guide_assets(object_key, media_type, width, height, alt_text, review_status)')
      .eq('category_id', cat.id)
      .eq('status', 'published');
    if (entriesError) throw entriesError;

    const visible = (rows || [])
      .map((e) => ({ e, asset: shapeAsset(e.guide_assets) }))
      .filter((x) => x.asset)
      .sort((a, b) => bySort(a.e, b.e));
    const current = visible.find((x) => x.e.slug === slug);
    if (!current) return res.status(404).json({ error: 'Not found' });

    res.set('Cache-Control', 'public, max-age=60');
    res.json({
      data: {
        module: cat.module,
        category: { slug: cat.slug, title: cat.title },
        slug: current.e.slug,
        title: current.e.title,
        summary: current.e.summary,
        body_markdown: current.e.body_markdown,
        asset: current.asset,
        seo: { title: current.e.seo_title ?? null, description: current.e.seo_description ?? null },
        related: visible
          .filter((x) => x.e.slug !== slug)
          .slice(0, 4)
          .map(({ e, asset }) => ({ slug: e.slug, title: e.title, summary: e.summary, asset })),
      },
    });
  } catch (err) {
    console.error('guide entry failed:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getTree, getEntry, shapeTree, shapeAsset, MODULES };

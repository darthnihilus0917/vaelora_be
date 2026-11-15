process.env.R2_PUBLIC_URL = 'https://cdn.example.test/';
process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'http://localhost';
process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'x';

const test = require('node:test');
const assert = require('node:assert/strict');
const { shapeTree } = require('../src/controllers/publicGuidesController');

const asset = (status = 'approved') => ({ object_key: 'watch-guide/a.webp', media_type: 'image/webp', width: 10, height: 10, alt_text: 'alt', review_status: status });
const entry = (over = {}) => ({ slug: 'a', title: 'A', summary: 's', sort_order: 0, status: 'published', guide_assets: asset(), ...over });
const cat = (over = {}) => ({ module: 'watch-guide', slug: 'c', title: 'C', summary: '', sort_order: 0, status: 'published', guide_entries: [entry()], ...over });

test('published category + published entry + approved image is visible, URL built from base', () => {
  const t = shapeTree([cat()]);
  assert.equal(t['watch-guide'].length, 1);
  assert.equal(t['watch-guide'][0].entries[0].asset.url, 'https://cdn.example.test/watch-guide/a.webp');
});

test('draft entries, draft categories and unapproved images are never exposed', () => {
  assert.equal(shapeTree([cat({ guide_entries: [entry({ status: 'draft' })] })])['watch-guide'].length, 0);
  assert.equal(shapeTree([cat({ status: 'draft' })])['watch-guide'].length, 0);
  assert.equal(shapeTree([cat({ guide_entries: [entry({ guide_assets: asset('pending') })] })])['watch-guide'].length, 0);
  assert.equal(shapeTree([cat({ guide_entries: [entry({ guide_assets: asset('rejected') })] })])['watch-guide'].length, 0);
  assert.equal(shapeTree([cat({ guide_entries: [entry({ guide_assets: null })] })])['watch-guide'].length, 0);
});

test('a category with no visible entries is hidden; bodies are never in the tree', () => {
  assert.equal(shapeTree([cat({ guide_entries: [] })])['perfume-guide'].length, 0);
  const e = shapeTree([cat({ guide_entries: [entry({ body_markdown: 'secret' })] })])['watch-guide'][0].entries[0];
  assert.equal('body_markdown' in e, false);
});

test('unknown modules are ignored and ordering follows sort_order', () => {
  const t = shapeTree([
    cat({ module: 'other' }),
    cat({ slug: 'z', sort_order: 2 }),
    cat({ slug: 'y', sort_order: 1 }),
  ]);
  assert.deepEqual(t['watch-guide'].map((c) => c.slug), ['y', 'z']);
});

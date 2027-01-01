const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

// Runs the real controller against an in-memory stand-in for Supabase and R2.
process.env.SUPABASE_URL ||= 'http://localhost:1';
process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'test-key';

const tables = { site_settings: [{ id: 1, show_transactions: true }], shop_transactions: [], products: [{ id: 94, product_name: 'Casio LTP-B190D', model_no: 'LTP-B190D' }] };
let nextId = 1;

function query(name) {
  const s = { filters: [], orders: [], op: 'select', payload: null, limit: null, sel: '' };
  const withJoin = (row) => ({ ...row, ...(s.sel.includes('products(') ? { products: tables.products.find((p) => p.id === row.product_id) ?? null } : {}) });
  const run = (single) => {
    const rows = tables[name];
    const hit = rows.filter((r) => s.filters.every(([c, v]) => String(r[c]) === String(v)));
    let out;
    if (s.op === 'insert') {
      const row = { id: nextId++, created_at: new Date(2027, 0, nextId).toISOString(), updated_at: null, is_published: false, caption: '', ...s.payload };
      rows.push(row);
      out = [row];
    } else if (s.op === 'update') {
      hit.forEach((r) => Object.assign(r, s.payload));
      out = hit;
    } else if (s.op === 'delete') {
      hit.forEach((r) => rows.splice(rows.indexOf(r), 1));
      out = hit;
    } else {
      out = [...hit];
      for (const [col, o] of [...s.orders].reverse()) {
        out.sort((a, b) => {
          const [x, y] = [a[col] ?? '', b[col] ?? ''];
          return (x < y ? -1 : x > y ? 1 : 0) * (o.ascending === false ? -1 : 1);
        });
      }
      if (s.limit) out = out.slice(0, s.limit);
    }
    out = out.map(withJoin);
    if (single === 'one') return out.length ? { data: out[0], error: null } : { data: null, error: { message: 'no rows' } };
    if (single === 'maybe') return { data: out[0] ?? null, error: null };
    return { data: out, error: null };
  };
  const b = {
    select(sel) { s.sel = sel || s.sel; return b; },
    insert(p) { s.op = 'insert'; s.payload = p; return b; },
    update(p) { s.op = 'update'; s.payload = p; return b; },
    delete() { s.op = 'delete'; return b; },
    eq(c, v) { s.filters.push([c, v]); return b; },
    order(c, o = {}) { s.orders.push([c, o]); return b; },
    limit(n) { s.limit = n; return b; },
    single: () => Promise.resolve(run('one')),
    maybeSingle: () => Promise.resolve(run('maybe')),
    then: (res, rej) => Promise.resolve(run()).then(res, rej),
  };
  return b;
}

const uploads = [];
const deleted = [];
const stub = (file, exports) => {
  const resolved = require.resolve(path.join('..', 'src', file));
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports };
};
stub('config/supabaseClient.js', { from: query });
stub('utils/r2Storage.js', {
  uploadSiteImage: async (folder) => {
    const key = `site/${folder}/${uploads.length + 1}.jpg`;
    uploads.push(key);
    return { key, url: `https://cdn.test/${key}` };
  },
  deleteImage: async (key) => { deleted.push(key); },
});
const c = require('../src/controllers/transactionsController');
const settings = require('../src/controllers/siteSettingsController');

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]);
const call = async (handler, req) => {
  const out = { code: 200, body: null, error: null };
  const res = { status(code) { out.code = code; return this; }, json(body) { out.body = body; } };
  await handler({ params: {}, body: {}, ...req }, res, (err) => { out.error = err; });
  return out;
};
const body = (details) => ({ transaction: JSON.stringify(details) });

test('needs a title, a real photo and an existing product to create', async () => {
  assert.strictEqual((await call(c.createTransaction, { body: body({ title: 'x' }) })).error.status, 400); // no photo
  const fake = { buffer: Buffer.from('<html>not an image</html>'), originalname: 'a.jpg' };
  assert.match((await call(c.createTransaction, { body: body({ title: 'x' }), file: fake })).error.message, /JPG, PNG or WebP/);
  const badProduct = await call(c.createTransaction, { body: body({ title: 'x', product_id: 12345 }), file: { buffer: JPEG, originalname: 'a.jpg' } });
  assert.match(badProduct.error.message, /does not exist/);
  assert.strictEqual(uploads.length, 0, 'nothing is uploaded when the entry is rejected');
  assert.strictEqual(tables.shop_transactions.length, 0);
});

test('creates a draft that is hidden from the public until published', async () => {
  const made = await call(c.createTransaction, {
    body: body({ title: 'Casio Tank delivered', caption: 'Ortigas meet-up', product_id: 94, transacted_on: '2027-01-02' }),
    file: { buffer: JPEG, originalname: 'a.jpg' },
  });
  assert.strictEqual(made.code, 201);
  assert.strictEqual(made.body.data.product_name, 'Casio LTP-B190D');
  assert.strictEqual(made.body.data.is_published, false);
  assert.strictEqual((await call(c.getPublicTransactions, {})).body.data.length, 0);

  const id = made.body.data.id;
  const toggled = await call(c.updateTransaction, { params: { id }, body: { is_published: true } });
  assert.strictEqual(toggled.body.data.is_published, true);
  const pub = (await call(c.getPublicTransactions, {})).body.data;
  assert.strictEqual(pub.length, 1);
  assert.deepStrictEqual(Object.keys(pub[0]).sort(), ['caption', 'id', 'image_url', 'product_id', 'product_name', 'title', 'transacted_on']);
});

test('public list is newest first and published only', async () => {
  const add = (title, date, published) =>
    call(c.createTransaction, { body: body({ title, transacted_on: date, is_published: published }), file: { buffer: JPEG, originalname: 'a.jpg' } });
  await add('older', '2026-11-01', true);
  await add('newest', '2027-02-01', true);
  await add('draft', '2027-03-01', false);
  const titles = (await call(c.getPublicTransactions, {})).body.data.map((t) => t.title);
  assert.deepStrictEqual(titles.slice(0, 3), ['newest', 'Casio Tank delivered', 'older']);
  assert.ok(!titles.includes('draft'));
  assert.strictEqual((await call(c.listTransactions, {})).body.data.length, tables.shop_transactions.length);
});

test('a new photo replaces the old one and the old file is removed', async () => {
  const row = tables.shop_transactions[0];
  const oldKey = row.image_storage_key;
  const out = await call(c.updateTransaction, { params: { id: row.id }, body: body({ title: 'Renamed' }), file: { buffer: JPEG, originalname: 'b.jpg' } });
  assert.strictEqual(out.body.data.title, 'Renamed');
  assert.notStrictEqual(row.image_storage_key, oldKey);
  assert.ok(deleted.includes(oldKey));
});

test('deleting removes the entry and its photo; unknown ids are 404', async () => {
  const row = tables.shop_transactions[0];
  const key = row.image_storage_key;
  const before = tables.shop_transactions.length;
  assert.strictEqual((await call(c.deleteTransaction, { params: { id: row.id } })).body.success, true);
  assert.strictEqual(tables.shop_transactions.length, before - 1);
  assert.ok(deleted.includes(key));
  assert.strictEqual((await call(c.deleteTransaction, { params: { id: 9999 } })).error.status, 404);
  assert.strictEqual((await call(c.updateTransaction, { params: { id: 9999 }, body: { title: 'x' } })).error.status, 404);
});

test('switching the Transactions section off empties the public list, and on brings it back', async () => {
  const made = await call(c.createTransaction, { body: body({ title: 'Switch test', is_published: true }), file: { buffer: JPEG, originalname: 'a.jpg' } });
  assert.strictEqual(made.error, null);
  const titles = async () => (await call(c.getPublicTransactions, {})).body.data.map((t) => t.title);

  assert.strictEqual((await call(settings.getTransactionsSection, {})).body.data.enabled, true);
  assert.ok((await titles()).includes('Switch test'));

  assert.strictEqual((await call(settings.setTransactionsSection, { body: { enabled: false } })).body.data.enabled, false);
  assert.deepStrictEqual(await titles(), []);
  assert.strictEqual((await call(settings.getTransactionsSection, {})).body.data.enabled, false);

  assert.strictEqual((await call(settings.setTransactionsSection, { body: { enabled: true } })).body.data.enabled, true);
  assert.ok((await titles()).includes('Switch test'));
});

test('the Transactions switch only accepts true or false', async () => {
  for (const bad of [undefined, 'yes', 1, null]) {
    assert.strictEqual((await call(settings.setTransactionsSection, { body: { enabled: bad } })).error.status, 400);
  }
});

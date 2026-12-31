const test = require('node:test');
const assert = require('node:assert');

process.env.SUPABASE_URL ||= 'http://localhost:1';
process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'test-key';
const { parseTransaction } = require('../src/controllers/transactionsController');

test('accepts a full entry and tidies the text', () => {
  const { fields } = parseTransaction({
    title: '  Sold   a Casio ', caption: ' Meet-up in\r\nOrtigas ', product_id: '94', transacted_on: '2026-12-20', is_published: true,
  });
  assert.deepStrictEqual(fields, {
    title: 'Sold a Casio', caption: 'Meet-up in\nOrtigas', product_id: 94, transacted_on: '2026-12-20', is_published: true,
  });
});

test('a title is required when creating, optional when updating', () => {
  for (const title of [undefined, '', '   ', 5]) assert.ok(parseTransaction({ title }).error, String(title));
  assert.deepStrictEqual(parseTransaction({ is_published: false }, { requireTitle: false }).fields, { is_published: false });
});

test('rejects over-long text and a bad date or product', () => {
  assert.ok(parseTransaction({ title: 'a'.repeat(81) }).error);
  assert.ok(parseTransaction({ title: 'ok', caption: 'a'.repeat(601) }).error);
  for (const transacted_on of ['2026-13-01', '2026-02-30', 'tomorrow', 20261220]) {
    assert.ok(parseTransaction({ title: 'ok', transacted_on }).error, String(transacted_on));
  }
  for (const product_id of [0, -1, 1.5, 'abc']) assert.ok(parseTransaction({ title: 'ok', product_id }).error, String(product_id));
});

test('blank product and date clear the link', () => {
  assert.deepStrictEqual(parseTransaction({ title: 'ok', product_id: '', transacted_on: null }).fields, {
    title: 'ok', product_id: null, transacted_on: null,
  });
});

test('published must be a real boolean', () => {
  assert.ok(parseTransaction({ title: 'ok', is_published: 'true' }).error);
  assert.strictEqual(parseTransaction({ title: 'ok' }).fields.is_published, undefined);
});

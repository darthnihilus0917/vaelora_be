const test = require('node:test');
const assert = require('node:assert/strict');
const { validateStyleProfile } = require('../src/utils/styleVocab');

const good = {
  case_finish: 'gold',
  strap_type: 'steel',
  occasion_tags: ['everyday', 'office'],
  style_tags: ['retro'],
  case_width_mm: '36.3',
  is_published: true,
};

test('accepts a complete profile and normalizes numbers', () => {
  const { value, errors } = validateStyleProfile(good);
  assert.deepEqual(errors, []);
  assert.equal(value.case_width_mm, 36.3);
  assert.equal(value.lug_to_lug_mm, null);
  assert.equal(value.is_published, true);
});

test('drops fields that are not whitelisted', () => {
  const { value } = validateStyleProfile({ ...good, product_id: 999, hacked: 'x' });
  assert.equal('product_id' in value, false);
  assert.equal('hacked' in value, false);
});

test('rejects unknown enum and tag values', () => {
  const { errors } = validateStyleProfile({ ...good, case_finish: 'platinum', occasion_tags: ['beach'] });
  assert.deepEqual(errors.map((e) => e.field).sort(), ['case_finish', 'occasion_tags']);
});

test('rejects non-positive, non-numeric and oversized measurements', () => {
  for (const bad of [-1, 0, 'abc', 1000]) {
    const { errors } = validateStyleProfile({ ...good, case_width_mm: bad });
    assert.equal(errors.some((e) => e.field === 'case_width_mm'), true, `value ${bad}`);
  }
});

test('cannot publish without finish, strap and an occasion', () => {
  const { errors } = validateStyleProfile({ is_published: true });
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /case finish.*strap type.*occasion/);
});

test('a draft may be incomplete', () => {
  const { errors, value } = validateStyleProfile({ case_finish: 'silver' });
  assert.deepEqual(errors, []);
  assert.equal(value.is_published, false);
});

test('de-duplicates tags and tolerates a missing body', () => {
  assert.deepEqual(validateStyleProfile({ occasion_tags: ['office', 'office'] }).value.occasion_tags, ['office']);
  assert.deepEqual(validateStyleProfile(undefined).errors, []);
});

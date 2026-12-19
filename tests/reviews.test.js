const test = require('node:test');
const assert = require('node:assert');

process.env.SUPABASE_URL ||= 'http://localhost:1';
process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'test-key';
const { parseReview, summarise } = require('../src/controllers/reviewsController');

test('accepts a named review and trims it', () => {
  assert.deepStrictEqual(parseReview({ rating: 5, name: '  Ana   Cruz ', comment: ' Great\r\nseller ' }).review, {
    rating: 5, reviewer_name: 'Ana Cruz', comment: 'Great\nseller', status: 'pending',
  });
});

test('anonymous or blank names are stored as null', () => {
  assert.strictEqual(parseReview({ rating: 4, name: 'Ana', anonymous: true }).review.reviewer_name, null);
  assert.strictEqual(parseReview({ rating: 4, name: '   ' }).review.reviewer_name, null);
});

test('rejects bad ratings and over-long text', () => {
  for (const rating of [0, 6, 4.5, '5', undefined]) assert.ok(parseReview({ rating }).error, String(rating));
  assert.ok(parseReview({ rating: 3, name: 'a'.repeat(61) }).error);
  assert.ok(parseReview({ rating: 3, comment: 'a'.repeat(1001) }).error);
  assert.ok(parseReview({ rating: 3, comment: { x: 1 } }).error);
});

test('a visitor cannot approve their own review', () => {
  assert.strictEqual(parseReview({ rating: 5, status: 'approved' }).review.status, 'pending');
});

test('the hidden honeypot field marks a bot', () => {
  assert.deepStrictEqual(parseReview({ rating: 5, website: 'http://spam' }), { spam: true });
});

test('summarises the star counts', () => {
  assert.deepStrictEqual(summarise([0, 0, 0, 1, 2]), { count: 3, average: 4.7, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2 } });
  assert.strictEqual(summarise([0, 0, 0, 0, 0]).average, null);
});

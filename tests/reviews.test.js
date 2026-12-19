const test = require('node:test');
const assert = require('node:assert');

process.env.SUPABASE_URL ||= 'http://localhost:1';
process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'test-key';
const { parseReview, summarise, countTags } = require('../src/controllers/reviewsController');

test('accepts a named review and trims it', () => {
  assert.deepStrictEqual(parseReview({ rating: 5, name: '  Ana   Cruz ', comment: ' Great\r\nseller ' }).review, {
    rating: 5, reviewer_name: 'Ana Cruz', comment: 'Great\nseller', tags: [], status: 'pending',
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

test('keeps known qualities once each and rejects anything else', () => {
  const tags = ['pricing', 'communication', 'pricing'];
  assert.deepStrictEqual(parseReview({ rating: 5, tags }).review.tags, ['communication', 'pricing']);
  assert.ok(parseReview({ rating: 5, tags: ['nope'] }).error);
  assert.ok(parseReview({ rating: 5, tags: 'pricing' }).error);
});

test('counts praised qualities, most common first', () => {
  const rows = [{ tags: ['pricing'] }, { tags: ['pricing', 'packaging'] }, { tags: [] }];
  assert.deepStrictEqual(countTags(rows), [{ key: 'pricing', count: 2 }, { key: 'packaging', count: 1 }]);
});

test('recognises images by their bytes, not their claimed type', () => {
  const { sniffImage } = require('../src/utils/proofStorage');
  const bytes = (...head) => Buffer.concat([Buffer.from(head), Buffer.alloc(12)]);
  assert.strictEqual(sniffImage(bytes(0xff, 0xd8, 0xff)).ext, 'jpg');
  assert.strictEqual(sniffImage(bytes(0x89, 0x50, 0x4e, 0x47)).ext, 'png');
  assert.strictEqual(sniffImage(Buffer.from('RIFF0000WEBPxxxx')).ext, 'webp');
  assert.strictEqual(sniffImage(Buffer.from('<html><script>')), null);
  assert.strictEqual(sniffImage(Buffer.alloc(0)), null);
});

test('builds the alert email with the BCC, only when configured', () => {
  const { buildAlert } = require('../src/utils/reviewAlert');
  const review = { rating: 2, reviewer_name: null, comment: 'Late', tags: ['punctuality'], proof_path: 'a.jpg' };
  assert.strictEqual(buildAlert(review, {}), null);
  assert.strictEqual(buildAlert(review, { RESEND_API_KEY: 'k' }), null);
  const mail = buildAlert(review, { RESEND_API_KEY: 'k', REVIEW_ALERT_TO: 'a@x.test', REVIEW_ALERT_BCC: 'b@x.test' });
  assert.deepStrictEqual([mail.to, mail.bcc], [['a@x.test'], ['b@x.test']]);
  assert.match(mail.text, /Anonymous[\s\S]*Could be better: punctuality[\s\S]*attached/);
  assert.ok(!mail.text.includes('a.jpg'));
});

test('a mail failure never breaks the submission', async () => {
  const { sendReviewAlert } = require('../src/utils/reviewAlert');
  const env = { RESEND_API_KEY: 'k', REVIEW_ALERT_TO: 'a@x.test' };
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.strictEqual(await sendReviewAlert({ rating: 5 }, env, async () => { throw new Error('down'); }), false);
    assert.strictEqual(await sendReviewAlert({ rating: 5 }, env, async () => ({ ok: false, status: 403, text: async () => 'no' })), false);
    assert.strictEqual(await sendReviewAlert({ rating: 5 }, env, async () => ({ ok: true })), true);
  } finally {
    console.error = quiet;
  }
});

const supabase = require('../config/supabaseClient');
const { sniffImage, saveProof, removeProof, proofLink } = require('../utils/proofStorage');
const { sendReviewAlert } = require('../utils/reviewAlert');

// Customer reviews. The public side is anonymous: it can read approved rows and
// add new 'pending' ones, nothing else. Moderation is admin-only (reviewsRoutes).

const TABLE = 'customer_reviews';
const STATUSES = ['pending', 'approved', 'hidden'];
const NAME_MAX = 60;
const COMMENT_MAX = 1000;
const PUBLIC_LIMIT = 100;
// Serverless instances don't share the rate limiter's memory, so this bounds
// how far a flood of junk submissions can pile up.
const PENDING_MAX = 200;
// Must match vaelora_fe src/utils/reviewTags.js.
const REVIEW_TAGS = ['communication', 'punctuality', 'pricing', 'item_as_described', 'authenticity', 'packaging', 'friendliness'];

// Pure: request body -> { review } | { error } | { spam: true }.
function parseReview(body) {
  const input = body && typeof body === 'object' ? body : {};
  // Honeypot: the form hides this field, so only a bot fills it.
  if (input.website) return { spam: true };
  const { rating } = input;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Choose a rating from 1 to 5 stars.' };
  for (const key of ['name', 'comment']) {
    if (input[key] != null && typeof input[key] !== 'string') return { error: `Invalid ${key}.` };
  }
  const name = input.anonymous ? '' : String(input.name || '').replace(/\s+/g, ' ').trim();
  const comment = String(input.comment || '').replace(/\r\n/g, '\n').trim();
  if (name.length > NAME_MAX) return { error: `Name must be ${NAME_MAX} characters or fewer.` };
  if (comment.length > COMMENT_MAX) return { error: `Review must be ${COMMENT_MAX} characters or fewer.` };
  const picked = input.tags ?? [];
  if (!Array.isArray(picked) || picked.some((t) => !REVIEW_TAGS.includes(t))) return { error: 'Invalid selection.' };
  const tags = REVIEW_TAGS.filter((t) => picked.includes(t));
  return { review: { rating, reviewer_name: name || null, comment, tags, status: 'pending' } };
}

// Pure: [count of 1-star, ..., count of 5-star] -> summary.
function summarise(counts) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const stars = counts.reduce((sum, n, i) => sum + n * (i + 1), 0);
  return {
    count: total,
    average: total ? Math.round((stars / total) * 10) / 10 : null,
    distribution: Object.fromEntries(counts.map((n, i) => [i + 1, n])),
  };
}

// Pure: tag rows from positive reviews -> most-praised first.
function countTags(rows) {
  return REVIEW_TAGS
    .map((key) => ({ key, count: rows.filter((r) => r.tags?.includes(key)).length }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count);
}

const toPublic = (row) => ({
  id: row.id,
  rating: row.rating,
  name: row.reviewer_name,
  comment: row.comment,
  tags: row.tags || [],
  created_at: row.created_at,
});

function fail(res, label, err) {
  console.error(`${label} failed:`, err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
}

async function countRows(column, value, extra) {
  let query = supabase.from(TABLE).select('id', { count: 'exact', head: true }).eq(column, value);
  if (extra) query = query.eq(extra[0], extra[1]);
  const { count, error } = await query;
  if (error) throw error;
  return count || 0;
}

async function getPublicReviews(req, res) {
  try {
    const [list, praise, ...counts] = await Promise.all([
      supabase
        .from(TABLE)
        .select('id, rating, reviewer_name, comment, tags, created_at')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(PUBLIC_LIMIT),
      supabase.from(TABLE).select('tags').eq('status', 'approved').gte('rating', 4).limit(1000),
      ...[1, 2, 3, 4, 5].map((stars) => countRows('status', 'approved', ['rating', stars])),
    ]);
    if (list.error) throw list.error;
    if (praise.error) throw praise.error;
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ data: { summary: { ...summarise(counts), praised: countTags(praise.data) }, reviews: list.data.map(toPublic) } });
  } catch (err) {
    fail(res, 'public reviews', err);
  }
}

// With a proof image the form is multipart and the fields arrive as one JSON
// string; without one it is a plain JSON body.
function readBody(body) {
  if (typeof body?.review !== 'string') return body;
  try {
    return JSON.parse(body.review);
  } catch {
    return {};
  }
}

async function createReview(req, res) {
  const parsed = parseReview(readBody(req.body));
  // Answer a bot exactly like a real submission, but keep nothing.
  if (parsed.spam) return res.status(201).json({ success: true, data: { status: 'pending' } });
  if (parsed.error) return res.status(400).json({ success: false, error: parsed.error });
  const image = req.file ? sniffImage(req.file.buffer) : null;
  if (req.file && !image) return res.status(400).json({ success: false, error: 'Attach a JPG, PNG or WebP image.' });
  let proofPath = null;
  try {
    if ((await countRows('status', 'pending')) >= PENDING_MAX) {
      return res.status(429).json({ success: false, error: 'We can’t take new reviews right now. Please try again later.' });
    }
    if (image) proofPath = await saveProof(req.file.buffer, image);
    const { error } = await supabase.from(TABLE).insert([{ ...parsed.review, proof_path: proofPath }]);
    if (error) throw error;
    // Awaited because a serverless function may stop once it has responded.
    await sendReviewAlert({ ...parsed.review, proof_path: proofPath });
    res.status(201).json({ success: true, data: { status: 'pending' } });
  } catch (err) {
    await removeProof(proofPath);
    fail(res, 'create review', err);
  }
}

async function listReviews(req, res) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('id, rating, reviewer_name, comment, tags, status, created_at, moderated_at, proof_path')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) throw error;
    res.json({ success: true, data: data.map(({ proof_path: path, ...row }) => ({ ...row, has_proof: Boolean(path) })) });
  } catch (err) {
    fail(res, 'list reviews', err);
  }
}

const validId = (id) => /^[1-9]\d{0,15}$/.test(id);

// Only the status can change: the shop never edits what a customer wrote.
async function moderateReview(req, res) {
  const { id } = req.params;
  const status = req.body?.status;
  if (!validId(id) || !STATUSES.includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid review or status' });
  }
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .update({ status, moderated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id, status')
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Review not found' });
    res.json({ success: true, data });
  } catch (err) {
    fail(res, 'moderate review', err);
  }
}

async function deleteReview(req, res) {
  const { id } = req.params;
  if (!validId(id)) return res.status(400).json({ success: false, error: 'Invalid review' });
  try {
    const { data, error } = await supabase.from(TABLE).delete().eq('id', id).select('id, proof_path').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Review not found' });
    await removeProof(data.proof_path);
    res.json({ success: true, data: { id: data.id } });
  } catch (err) {
    fail(res, 'delete review', err);
  }
}

// A short-lived link to one review's private proof image.
async function getProof(req, res) {
  const { id } = req.params;
  if (!validId(id)) return res.status(400).json({ success: false, error: 'Invalid review' });
  try {
    const { data, error } = await supabase.from(TABLE).select('proof_path').eq('id', id).maybeSingle();
    if (error) throw error;
    if (!data?.proof_path) return res.status(404).json({ success: false, error: 'No proof attached' });
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { url: await proofLink(data.proof_path) } });
  } catch (err) {
    fail(res, 'review proof', err);
  }
}

module.exports = { getPublicReviews, createReview, listReviews, getProof, moderateReview, deleteReview, parseReview, summarise, countTags };

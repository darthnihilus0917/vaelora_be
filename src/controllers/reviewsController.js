const supabase = require('../config/supabaseClient');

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
  return { review: { rating, reviewer_name: name || null, comment, status: 'pending' } };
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

const toPublic = (row) => ({
  id: row.id,
  rating: row.rating,
  name: row.reviewer_name,
  comment: row.comment,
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
    const [list, ...counts] = await Promise.all([
      supabase
        .from(TABLE)
        .select('id, rating, reviewer_name, comment, created_at')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(PUBLIC_LIMIT),
      ...[1, 2, 3, 4, 5].map((stars) => countRows('status', 'approved', ['rating', stars])),
    ]);
    if (list.error) throw list.error;
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ data: { summary: summarise(counts), reviews: list.data.map(toPublic) } });
  } catch (err) {
    fail(res, 'public reviews', err);
  }
}

async function createReview(req, res) {
  const parsed = parseReview(req.body);
  // Answer a bot exactly like a real submission, but keep nothing.
  if (parsed.spam) return res.status(201).json({ success: true, data: { status: 'pending' } });
  if (parsed.error) return res.status(400).json({ success: false, error: parsed.error });
  try {
    if ((await countRows('status', 'pending')) >= PENDING_MAX) {
      return res.status(429).json({ success: false, error: 'We can’t take new reviews right now. Please try again later.' });
    }
    const { error } = await supabase.from(TABLE).insert([parsed.review]);
    if (error) throw error;
    res.status(201).json({ success: true, data: { status: 'pending' } });
  } catch (err) {
    fail(res, 'create review', err);
  }
}

async function listReviews(req, res) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('id, rating, reviewer_name, comment, status, created_at, moderated_at')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) throw error;
    res.json({ success: true, data });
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
    const { data, error } = await supabase.from(TABLE).delete().eq('id', id).select('id').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Review not found' });
    res.json({ success: true, data });
  } catch (err) {
    fail(res, 'delete review', err);
  }
}

module.exports = { getPublicReviews, createReview, listReviews, moderateReview, deleteReview, parseReview, summarise };

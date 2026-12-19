// Emails the shop when a review is waiting for approval, through Resend's API.
// Settings (Vercel env): RESEND_API_KEY, REVIEW_ALERT_TO, and optionally
// REVIEW_ALERT_BCC and REVIEW_ALERT_FROM. Unset means no email is sent.

const ADMIN_URL = 'https://vaeloramanila.com/admin/reviews';
const DEFAULT_FROM = 'Vaelora Manila <reviews@vaeloramanila.com>';
const TIMEOUT_MS = 5000;

const addresses = (value) => String(value || '').split(',').map((a) => a.trim()).filter(Boolean);

// Pure: the message for one review, or null when alerts aren't configured.
// Plain text only, so nothing a visitor typed can become markup or a link label.
function buildAlert(review, env) {
  const to = addresses(env.REVIEW_ALERT_TO);
  if (!env.RESEND_API_KEY || to.length === 0) return null;
  const bcc = addresses(env.REVIEW_ALERT_BCC);
  const ticked = (review.tags || []).map((t) => t.replace(/_/g, ' ')).join(', ');
  const lines = [
    'A new review is waiting for your approval.',
    '',
    `Rating: ${review.rating} out of 5`,
    `Name: ${review.reviewer_name || 'Anonymous'}`,
    ...(ticked ? [`${review.rating >= 4 ? 'Went well' : 'Could be better'}: ${ticked}`] : []),
    `Proof of purchase: ${review.proof_path ? 'attached (view it on the admin page)' : 'none'}`,
    '',
    review.comment || '(no comment)',
    '',
    `Publish, hide or delete it: ${ADMIN_URL}`,
  ];
  return {
    from: env.REVIEW_ALERT_FROM || DEFAULT_FROM,
    to,
    ...(bcc.length ? { bcc } : {}),
    subject: `New ${review.rating}-star review waiting for approval`,
    text: lines.join('\n'),
  };
}

// Never throws: the review is already saved, so a mail problem is only logged.
async function sendReviewAlert(review, env = process.env, send = fetch) {
  const message = buildAlert(review, env);
  if (!message) return false;
  try {
    const res = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) console.error('review alert rejected:', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('review alert failed:', err.message);
    return false;
  }
}

module.exports = { buildAlert, sendReviewAlert };

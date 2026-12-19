const crypto = require('crypto');
const supabase = require('../config/supabaseClient');

// Proof-of-purchase images live in a private Supabase Storage bucket -- never
// in the public R2 bucket that serves product photos.
const BUCKET = 'review-proofs';
const LINK_SECONDS = 300;

// Pure: identifies the image from its bytes, not the name or type it claims.
function sniffImage(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return { ext: 'png', type: 'image/png' };
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

async function saveProof(buffer, image) {
  const path = `${crypto.randomUUID()}.${image.ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, { contentType: image.type });
  if (error) throw error;
  return path;
}

// Best effort: a leftover private file must not block deleting the review.
async function removeProof(path) {
  if (!path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.error('proof removal failed:', path, error.message);
}

async function proofLink(path) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, LINK_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}

module.exports = { sniffImage, saveProof, removeProof, proofLink };

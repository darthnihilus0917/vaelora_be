// Controlled vocabularies and validation for product_style_profiles (Style
// Studio). Kept free of Express/Supabase so it can be unit-tested directly.

const CASE_FINISHES = ['silver', 'gold', 'rose_gold', 'two_tone', 'black', 'other'];
const STRAP_TYPES = ['steel', 'leather', 'resin_rubber', 'mesh', 'fabric', 'other'];
const OCCASION_TAGS = ['everyday', 'office', 'formal', 'streetwear', 'date_night'];
const STYLE_TAGS = [
  'classic', 'dress', 'minimalist', 'retro', 'vintage', 'sporty',
  'statement', 'dainty', 'utilitarian', 'digital', 'diver', 'tank',
];
const CONTRAST_TAGS = ['low_contrast', 'high_contrast', 'versatile'];

const NUMERIC_FIELDS = ['case_width_mm', 'lug_to_lug_mm', 'lug_width_mm'];
const MAX_MM = 999.99; // NUMERIC(5,2)

function fail(errors, field, message) {
  errors.push({ field, message });
}

function parseTags(value, allowed, field, errors) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    fail(errors, field, `${field} must be a list`);
    return [];
  }
  const unique = [...new Set(value)];
  const bad = unique.filter((tag) => !allowed.includes(tag));
  if (bad.length) fail(errors, field, `${field} has unknown value(s): ${bad.join(', ')}`);
  return unique;
}

function parseMm(value, field, errors) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > MAX_MM) {
    fail(errors, field, `${field} must be a number between 0 and ${MAX_MM}`);
    return null;
  }
  return Math.round(n * 100) / 100;
}

/**
 * Validates and normalizes a style-profile request body. Returns
 * `{ value, errors }`; only whitelisted fields appear in `value`. A row can
 * only be published once it has a finish, a strap type and at least one
 * occasion tag — an unverified/empty profile must never reach the storefront.
 */
function validateStyleProfile(body) {
  const errors = [];
  const input = body && typeof body === 'object' ? body : {};

  const caseFinish = input.case_finish ?? null;
  if (caseFinish !== null && !CASE_FINISHES.includes(caseFinish)) {
    fail(errors, 'case_finish', `case_finish must be one of: ${CASE_FINISHES.join(', ')}`);
  }

  const strapType = input.strap_type ?? null;
  if (strapType !== null && !STRAP_TYPES.includes(strapType)) {
    fail(errors, 'strap_type', `strap_type must be one of: ${STRAP_TYPES.join(', ')}`);
  }

  let dialColor = input.dial_color ?? null;
  if (dialColor !== null) {
    if (typeof dialColor !== 'string') {
      fail(errors, 'dial_color', 'dial_color must be text');
      dialColor = null;
    } else {
      dialColor = dialColor.trim().slice(0, 40) || null;
    }
  }

  const value = {
    case_finish: caseFinish,
    dial_color: dialColor,
    strap_type: strapType,
    occasion_tags: parseTags(input.occasion_tags, OCCASION_TAGS, 'occasion_tags', errors),
    style_tags: parseTags(input.style_tags, STYLE_TAGS, 'style_tags', errors),
    contrast_tags: parseTags(input.contrast_tags, CONTRAST_TAGS, 'contrast_tags', errors),
    is_published: input.is_published === true,
  };
  NUMERIC_FIELDS.forEach((field) => {
    value[field] = parseMm(input[field], field, errors);
  });

  if (value.is_published) {
    const missing = [];
    if (!value.case_finish) missing.push('case finish');
    if (!value.strap_type) missing.push('strap type');
    if (value.occasion_tags.length === 0) missing.push('at least one occasion');
    if (missing.length) fail(errors, 'is_published', `Cannot publish yet — missing ${missing.join(', ')}`);
  }

  return { value, errors };
}

module.exports = {
  CASE_FINISHES,
  STRAP_TYPES,
  OCCASION_TAGS,
  STYLE_TAGS,
  CONTRAST_TAGS,
  validateStyleProfile,
};

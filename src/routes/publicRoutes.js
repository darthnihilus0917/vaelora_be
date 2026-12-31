const express = require('express');
const { getAll, getById } = require('../controllers/publicProductsController');
const { getTree: getGuideTree, getEntry: getGuideEntry } = require('../controllers/publicGuidesController');
const { getPublicHeroImage } = require('../controllers/siteSettingsController');
const { getPublicReviews, createReview } = require('../controllers/reviewsController');
const { getPublicTransactions } = require('../controllers/transactionsController');
const { reviewLimiter } = require('../middleware/rateLimit');
const proofUpload = require('../middleware/proofUpload');

const router = express.Router();

// Intentionally no `authenticate` here — this is the public storefront catalog.
// See docs/public-storefront-backend-handover.md.
router.get('/products', getAll);
router.get('/products/:id', getById);
router.get('/hero-image', getPublicHeroImage);
// The Vaelora Guide — published + approved content only (see publicGuidesController.js).
router.get('/guides', getGuideTree);
router.get('/guides/:module/:category/:slug', getGuideEntry);
// Customer reviews: approved ones are readable; new ones wait for approval.
router.get('/reviews', getPublicReviews);
router.post('/reviews', reviewLimiter, proofUpload, createReview);
// Transactions shown on the home page and on the matching watch's page (published only).
router.get('/transactions', getPublicTransactions);

module.exports = router;

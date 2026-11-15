const express = require('express');
const { getAll, getById } = require('../controllers/publicProductsController');
const { getTree: getGuideTree, getEntry: getGuideEntry } = require('../controllers/publicGuidesController');
const { getPublicHeroImage } = require('../controllers/siteSettingsController');

const router = express.Router();

// Intentionally no `authenticate` here — this is the public storefront catalog.
// See docs/public-storefront-backend-handover.md.
router.get('/products', getAll);
router.get('/products/:id', getById);
router.get('/hero-image', getPublicHeroImage);
// The Vaelora Guide — published + approved content only (see publicGuidesController.js).
router.get('/guides', getGuideTree);
router.get('/guides/:module/:category/:slug', getGuideEntry);

module.exports = router;

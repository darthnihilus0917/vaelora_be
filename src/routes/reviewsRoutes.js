const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { listReviews, getProof, moderateReview, deleteReview } = require('../controllers/reviewsController');

// Review moderation. Submitting and reading approved reviews are public and
// live in publicRoutes.js.
const router = express.Router();

router.use(authenticate, requireRole('admin', 'superadmin'));

router.get('/', listReviews);
router.get('/:id/proof', getProof);
router.patch('/:id', moderateReview);
router.delete('/:id', deleteReview);

module.exports = router;

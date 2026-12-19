const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { listReviews, moderateReview, deleteReview } = require('../controllers/reviewsController');

// Review moderation. Submitting and reading approved reviews are public and
// live in publicRoutes.js.
const router = express.Router();

router.use(authenticate, requireRole('admin', 'superadmin'));

router.get('/', listReviews);
router.patch('/:id', moderateReview);
router.delete('/:id', deleteReview);

module.exports = router;

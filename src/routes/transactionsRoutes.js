const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionsController');

// Managing the storefront's Transactions section (admin/superadmin). Reading the
// published ones is public and lives in publicRoutes.js.
const router = express.Router();

router.use(authenticate, requireRole('admin', 'superadmin'));

// One optional photo in the `image` field; the entry's details arrive as JSON in `transaction`.
const photo = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return next({ status: 400, message: err.message || 'Image upload failed' });
    next();
  });
};

router.get('/', listTransactions);
router.post('/', photo, createTransaction);
router.put('/:id', photo, updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
    purchaseCourse,
    getPendingTransactions,
    validateTransaction,
    getTransactionHistory
} = require('../controllers/transactionController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// @route   POST /api/transactions/purchase
router.post('/purchase', auth, roleCheck('learner'), purchaseCourse);

// @route   GET /api/transactions/pending
router.get('/pending', auth, roleCheck('instructor'), getPendingTransactions);

// @route   POST /api/transactions/:id/validate
router.post('/:id/validate', auth, roleCheck('instructor'), validateTransaction);

// @route   GET /api/transactions/history
router.get('/history', auth, getTransactionHistory);

module.exports = router;

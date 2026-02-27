const express = require('express');
const router = express.Router();
const { setupBankAccount, getBalance, getProfile, getAllUsers } = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// @route   GET /api/users
// @desc    Get all users (Bank/Admin only)
router.get('/', auth, getAllUsers);

// @route   POST /api/users/bank-account
router.post('/bank-account', auth, roleCheck('learner'), setupBankAccount);

// @route   GET /api/users/balance
router.get('/balance', auth, getBalance);

// @route   GET /api/users/profile
router.get('/profile', auth, getProfile);

module.exports = router;

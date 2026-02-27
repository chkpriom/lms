const { User } = require('../models');

// @desc    Setup bank account for learner
// @route   POST /api/users/bank-account
// @access  Private (Learner only)
const setupBankAccount = async (req, res) => {
    try {
        const { accountNumber, secret } = req.body;

        if (!accountNumber || !secret) {
            return res.status(400).json({
                success: false,
                message: 'Please provide account number and secret'
            });
        }

        const user = await User.findByPk(req.user.id);

        user.bankAccountNumber = accountNumber;
        user.bankAccountSecret = secret;

        // Give $10,000 initial balance when setting up bank account
        if (user.balance === 0) {
            user.balance = 10000;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Bank account setup successfully. You received $10,000 as initial balance!',
            data: {
                bankAccount: {
                    accountNumber: user.bankAccountNumber
                },
                balance: user.balance
            }
        });
    } catch (error) {
        console.error('Bank account setup error:', error);
        res.status(500).json({
            success: false,
            message: 'Error setting up bank account',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get user balance
// @route   GET /api/users/balance
// @access  Private
const getBalance = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: ['balance', 'name', 'role']
        });

        res.status(200).json({
            success: true,
            data: {
                name: user.name,
                role: user.role,
                balance: user.balance
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching balance',
            error: error.message
        });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });

        res.status(200).json({
            success: true,
            data: {
                user
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
};

// @desc    Get all users (Bank/Admin only)
// @route   GET /api/users
// @access  Private (Bank/Organization)
const getAllUsers = async (req, res) => {
    try {
        // Only allow bank or organization to see all users
        if (req.user.role !== 'bank' && req.user.role !== 'organization') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            count: users.length,
            data: {
                users
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
};

module.exports = {
    setupBankAccount,
    getBalance,
    getProfile,
    getAllUsers
};

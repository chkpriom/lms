const { Transaction, Course, User, Enrollment, sequelize } = require('../models');

// @desc    Purchase a course (create transaction)
// @route   POST /api/transactions/purchase
// @access  Private (Learner)
const purchaseCourse = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide course ID'
            });
        }

        // Check if course exists
        const course = await Course.findByPk(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            where: {
                learnerId: req.user.id,
                courseId: courseId
            }
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'You have already purchased this course'
            });
        }

        // Check if learner has bank account
        const learner = await User.findByPk(req.user.id);
        if (!learner.bankAccountNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please setup your bank account first'
            });
        }

        // Create transaction
        const transaction = await Transaction.create({
            learnerId: req.user.id,
            courseId: courseId,
            amount: course.price,
            status: 'pending',
            bankFromAccount: learner.bankAccountNumber,
            bankToAccount: 'LMS_ORG_ACCOUNT'
        });

        res.status(201).json({
            success: true,
            message: 'Purchase request created. Waiting for instructor validation.',
            data: {
                transaction: {
                    id: transaction.id,
                    course: course.title,
                    amount: transaction.amount,
                    status: transaction.status,
                    createdAt: transaction.createdAt
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing purchase',
            error: error.message
        });
    }
};

// @desc    Get pending transactions for instructor
// @route   GET /api/transactions/pending
// @access  Private (Instructor)
const getPendingTransactions = async (req, res) => {
    try {
        // Find courses taught by this instructor
        const courses = await Course.findAll({
            where: { instructorId: req.user.id },
            attributes: ['id']
        });
        const courseIds = courses.map(course => course.id);

        // Find pending transactions for these courses
        const transactions = await Transaction.findAll({
            where: {
                courseId: courseIds,
                status: 'pending'
            },
            include: [
                {
                    model: User,
                    as: 'learner',
                    attributes: ['name', 'email']
                },
                {
                    model: Course,
                    as: 'course',
                    attributes: ['title', 'price']
                }
            ]
        });

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: {
                transactions
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching pending transactions',
            error: error.message
        });
    }
};

// @desc    Validate transaction (instructor)
// @route   POST /api/transactions/:id/validate
// @access  Private (Instructor)
const validateTransaction = async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const transaction = await Transaction.findByPk(req.params.id, {
            include: [
                { model: Course, as: 'course' },
                { model: User, as: 'learner' }
            ],
            transaction: t
        });

        if (!transaction) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }

        // Check if instructor owns this course
        if (transaction.course.instructorId !== req.user.id) {
            await t.rollback();
            return res.status(403).json({
                success: false,
                message: 'You can only validate transactions for your own courses'
            });
        }

        if (transaction.status !== 'pending') {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: `Transaction is already ${transaction.status}`
            });
        }

        const learner = transaction.learner;

        // In a real system, this would verify with bank API
        // For simulation, we just check if bank account exists
        if (!learner.bankAccountNumber) {
            transaction.status = 'failed';
            await transaction.save({ transaction: t });
            await t.commit();

            return res.status(400).json({
                success: false,
                message: 'Learner bank account not found. Transaction failed.'
            });
        }

        // Update transaction status
        transaction.status = 'validated';
        transaction.validatedById = req.user.id;
        await transaction.save({ transaction: t });

        // Transfer money: learner -> instructor
        learner.balance = parseFloat(learner.balance) - parseFloat(transaction.amount);
        await learner.save({ transaction: t });

        const instructor = await User.findByPk(req.user.id, { transaction: t });
        instructor.balance = parseFloat(instructor.balance) + parseFloat(transaction.amount);
        await instructor.save({ transaction: t });

        // Mark transaction as completed
        transaction.status = 'completed';
        transaction.completedAt = new Date();
        await transaction.save({ transaction: t });

        // Create enrollment
        const enrollment = await Enrollment.create({
            learnerId: learner.id,
            courseId: transaction.course.id,
            transactionId: transaction.id
        }, { transaction: t });

        // Save enrollment ID in transaction
        transaction.enrollmentId = enrollment.id;
        await transaction.save({ transaction: t });

        await t.commit();

        res.status(200).json({
            success: true,
            message: 'Transaction validated and completed successfully',
            data: {
                transaction: {
                    id: transaction.id,
                    status: transaction.status,
                    amount: transaction.amount,
                    completedAt: transaction.completedAt
                },
                enrollment: {
                    id: enrollment.id,
                    enrolledAt: enrollment.enrolledAt
                },
                balances: {
                    learnerBalance: learner.balance,
                    instructorBalance: instructor.balance
                }
            }
        });
    } catch (error) {
        await t.rollback();
        res.status(500).json({
            success: false,
            message: 'Error validating transaction',
            error: error.message
        });
    }
};

// @desc    Get transaction history
// @route   GET /api/transactions/history
// @access  Private
const getTransactionHistory = async (req, res) => {
    try {
        let transactions;

        if (req.user.role === 'learner') {
            transactions = await Transaction.findAll({
                where: { learnerId: req.user.id },
                include: [
                    { model: Course, as: 'course', attributes: ['title'] },
                    { model: Enrollment, as: 'relatedEnrollment' }
                ],
                order: [['createdAt', 'DESC']]
            });
        } else if (req.user.role === 'instructor') {
            const courses = await Course.findAll({
                where: { instructorId: req.user.id },
                attributes: ['id']
            });
            const courseIds = courses.map(course => course.id);

            transactions = await Transaction.findAll({
                where: { courseId: courseIds },
                include: [
                    { model: User, as: 'learner', attributes: ['name', 'email'] },
                    { model: Course, as: 'course', attributes: ['title'] },
                    { model: Enrollment, as: 'relatedEnrollment' }
                ],
                order: [['createdAt', 'DESC']]
            });
        } else {
            // Organization can see all transactions
            transactions = await Transaction.findAll({
                include: [
                    { model: User, as: 'learner', attributes: ['name', 'email'] },
                    { model: Course, as: 'course', attributes: ['title'] },
                    { model: User, as: 'validator', attributes: ['name'] },
                    { model: Enrollment, as: 'relatedEnrollment' }
                ],
                order: [['createdAt', 'DESC']]
            });
        }

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: {
                transactions
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching transaction history',
            error: error.message
        });
    }
};

module.exports = {
    purchaseCourse,
    getPendingTransactions,
    validateTransaction,
    getTransactionHistory
};

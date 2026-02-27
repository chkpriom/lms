const { Certificate, Enrollment, Course, User } = require('../models');

// Generate unique certificate number
const generateCertificateNumber = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `CERT-${timestamp}-${random}`;
};

// @desc    Complete course and issue certificate
// @route   POST /api/certificates/complete/:enrollmentId
// @access  Private (Learner)
const completeCourse = async (req, res) => {
    try {
        const enrollment = await Enrollment.findByPk(req.params.enrollmentId, {
            include: [{
                model: Course,
                as: 'course',
                attributes: ['title']
            }]
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        // Verify this enrollment belongs to the learner
        if (enrollment.learnerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'This enrollment does not belong to you'
            });
        }

        // Check if already completed
        if (enrollment.completed) {
            return res.status(400).json({
                success: false,
                message: 'Course already completed. Certificate already issued.'
            });
        }

        // Mark enrollment as completed
        enrollment.completed = true;
        enrollment.completedAt = new Date();
        await enrollment.save();

        // Create certificate
        const certificateNumber = generateCertificateNumber();
        const certificate = await Certificate.create({
            learnerId: req.user.id,
            courseId: enrollment.courseId,
            enrollmentId: enrollment.id,
            certificateNumber
        });

        const populatedCertificate = await Certificate.findByPk(certificate.id, {
            include: [
                { model: Course, as: 'course', attributes: ['title', 'description'] },
                { model: User, as: 'learner', attributes: ['name', 'email'] }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Congratulations! Course completed and certificate issued.',
            data: {
                certificate: populatedCertificate
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error completing course',
            error: error.message
        });
    }
};

// @desc    Get all certificates for learner
// @route   GET /api/certificates
// @access  Private (Learner)
const getCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.findAll({
            where: { learnerId: req.user.id },
            include: [{
                model: Course,
                as: 'course',
                attributes: ['title', 'description']
            }],
            order: [['issuedAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            count: certificates.length,
            data: {
                certificates
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching certificates',
            error: error.message
        });
    }
};

// @desc    Get specific certificate
// @route   GET /api/certificates/:id
// @access  Private
const getCertificateById = async (req, res) => {
    try {
        const certificate = await Certificate.findByPk(req.params.id, {
            include: [
                { model: Course, as: 'course', attributes: ['title', 'description'] },
                { model: User, as: 'learner', attributes: ['name', 'email'] }
            ]
        });

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        // Learners can only see their own certificates
        if (req.user.role === 'learner' && certificate.learnerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                certificate
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching certificate',
            error: error.message
        });
    }
};

module.exports = {
    completeCourse,
    getCertificates,
    getCertificateById
};

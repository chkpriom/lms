const express = require('express');
const router = express.Router();
const {
    completeCourse,
    getCertificates,
    getCertificateById
} = require('../controllers/certificateController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// @route   POST /api/certificates/complete/:enrollmentId
router.post('/complete/:enrollmentId', auth, roleCheck('learner'), completeCourse);

// @route   GET /api/certificates
router.get('/', auth, roleCheck('learner'), getCertificates);

// @route   GET /api/certificates/:id
router.get('/:id', auth, getCertificateById);

module.exports = router;

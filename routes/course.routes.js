const express = require('express');
const router = express.Router();
const {
    getAllCourses,
    getCourseById,
    createCourse,
    getCourseMaterials
} = require('../controllers/courseController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// @route   GET /api/courses
router.get('/', getAllCourses);

// @route   GET /api/courses/:id
router.get('/:id', getCourseById);

// @route   POST /api/courses
router.post('/', auth, roleCheck('instructor'), createCourse);

// @route   GET /api/courses/:id/materials
router.get('/:id/materials', auth, roleCheck('learner'), getCourseMaterials);

module.exports = router;

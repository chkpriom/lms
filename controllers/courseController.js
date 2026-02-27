const { Course, User, Enrollment } = require('../models');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.findAll({
            include: [{
                model: User,
                as: 'instructor',
                attributes: ['name', 'email']
            }],
            attributes: { exclude: ['materials'] }
        });

        res.status(200).json({
            success: true,
            count: courses.length,
            data: {
                courses
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching courses',
            error: error.message
        });
    }
};

// @desc    Get single course details
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findByPk(req.params.id, {
            include: [{
                model: User,
                as: 'instructor',
                attributes: ['name', 'email']
            }],
            attributes: { exclude: ['materials'] }
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                course
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course',
            error: error.message
        });
    }
};

// @desc    Upload/Create new course
// @route   POST /api/courses
// @access  Private (Instructor)
const createCourse = async (req, res) => {
    try {
        const { title, description, price, materials } = req.body;

        if (!title || !description || !price) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title, description, and price'
            });
        }

        // Get organization to pay instructor
        const organization = await User.findOne({ where: { role: 'organization' } });

        if (!organization) {
            return res.status(500).json({
                success: false,
                message: 'Organization not found in system'
            });
        }

        const uploadPayment = parseFloat(process.env.INSTRUCTOR_UPLOAD_PAYMENT) || 5000;

        // Check if organization has enough balance
        if (organization.balance < uploadPayment) {
            return res.status(400).json({
                success: false,
                message: 'Organization has insufficient funds to pay upload fee'
            });
        }

        // Create course
        const course = await Course.create({
            title,
            description,
            instructorId: req.user.id,
            price,
            materials: materials || { text: '', audio: '', video: '', mcq: [] },
            uploadPayment
        });

        // Pay instructor
        const instructor = await User.findByPk(req.user.id);
        instructor.balance = parseFloat(instructor.balance) + uploadPayment;
        await instructor.save();

        // Deduct from organization
        organization.balance = parseFloat(organization.balance) - uploadPayment;
        await organization.save();

        res.status(201).json({
            success: true,
            message: `Course created successfully. You received ${uploadPayment} as upload payment.`,
            data: {
                course,
                uploadPayment,
                newBalance: instructor.balance
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating course',
            error: error.message
        });
    }
};

// @desc    Get course materials (enrolled learners only)
// @route   GET /api/courses/:id/materials
// @access  Private (Learner - must be enrolled)
const getCourseMaterials = async (req, res) => {
    try {
        // Check if learner is enrolled
        const enrollment = await Enrollment.findOne({
            where: {
                learnerId: req.user.id,
                courseId: req.params.id
            }
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You must purchase this course to access materials'
            });
        }

        const course = await Course.findByPk(req.params.id, {
            include: [{
                model: User,
                as: 'instructor',
                attributes: ['name', 'email']
            }]
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                course: {
                    title: course.title,
                    description: course.description,
                    materials: course.materials,
                    instructor: course.instructor
                },
                enrollment: {
                    enrolledAt: enrollment.enrolledAt,
                    completed: enrollment.completed
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course materials',
            error: error.message
        });
    }
};

module.exports = {
    getAllCourses,
    getCourseById,
    createCourse,
    getCourseMaterials
};

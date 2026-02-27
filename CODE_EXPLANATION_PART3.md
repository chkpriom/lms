# LMS API - Complete Code Explanation (Part 3 - Final)

## Controllers (Continued)

### 12. `controllers/certificateController.js` - Certificate Logic

```javascript
const Certificate = require('../models/Certificate');
const Enrollment = require('../models/Enrollment');
```
**Explanation:** Import models needed for certificate operations.

#### generateCertificateNumber Helper

```javascript
const generateCertificateNumber = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `CERT-${timestamp}-${random}`;
};
```
**Explanation:**
- Helper function to create unique certificate numbers
- `Date.now()` - Current timestamp in milliseconds
- `Math.random()` - Random number 0-1
- `Math.floor()` - Round down to integer
- Format: "CERT-1765001234567-5432"
- Extremely unlikely to have duplicates

#### completeCourse Function

```javascript
const completeCourse = async (req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.enrollmentId)
            .populate('course');
```
**Explanation:**
- Get enrollment by ID (from URL parameter)
- Populate course data

```javascript
        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }
```
**Explanation:** Check if enrollment exists.

```javascript
        if (enrollment.learner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only complete your own courses'
            });
        }
```
**Explanation:**
- Security: Learner can only complete their own enrollments
- Prevents marking other people's courses as complete

```javascript
        if (enrollment.completed) {
            return res.status(400).json({
                success: false,
                message: 'Course already completed'
            });
        }
```
**Explanation:**
- Check if course already completed
- Prevents duplicate certificates

```javascript
        const existingCertificate = await Certificate.findOne({
            learner: req.user._id,
            course: enrollment.course._id
        });
```
**Explanation:** Double-check for existing certificate.

```javascript
        if (existingCertificate) {
            return res.status(400).json({
                success: false,
                message: 'Certificate already issued for this course'
            });
        }
```
**Explanation:** Prevent duplicate certificates from different enrollments.

```javascript
        enrollment.completed = true;
        await enrollment.save();
```
**Explanation:**
- Mark enrollment as completed
- Save to database

```javascript
        const certificate = await Certificate.create({
            learner: req.user._id,
            course: enrollment.course._id,
            enrollment: enrollment._id,
            certificateNumber: generateCertificateNumber()
        });
```
**Explanation:**
- **CREATE CERTIFICATE**
- Use our helper function to generate unique number

```javascript
        await certificate.populate('learner', 'name email');
        await certificate.populate('course', 'title description');
```
**Explanation:**
- Populate learner and course data for the response
- Makes certificate data complete

```javascript
        res.status(201).json({
            success: true,
            message: 'Congratulations! Course completed and certificate issued.',
            data: {
                certificate
            }
        });
```
**Explanation:** Return certificate with congratulations message.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error issuing certificate',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### getCertificates Function

```javascript
const getCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find({ learner: req.user._id })
            .populate('course', 'title description')
            .sort('-issuedAt');
```
**Explanation:**
- Find all certificates belonging to logged-in learner
- Populate course details
- Sort by newest first

```javascript
        res.status(200).json({
            success: true,
            count: certificates.length,
            data: {
                certificates
            }
        });
```
**Explanation:** Return all certificates with count.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching certificates',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### getCertificateById Function

```javascript
const getCertificateById = async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id)
            .populate('learner', 'name email')
            .populate('course', 'title description');
```
**Explanation:** Get specific certificate with full details.

```javascript
        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }
```
**Explanation:** Check existence.

```javascript
        if (req.user.role === 'learner' && certificate.learner._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only view your own certificates'
            });
        }
```
**Explanation:**
- Security: Learners can only view their own certificates
- Instructors and organization can view any certificate

```javascript
        res.status(200).json({
            success: true,
            data: {
                certificate
            }
        });
```
**Explanation:** Return certificate data.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching certificate',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

```javascript
module.exports = {
    completeCourse,
    getCertificates,
    getCertificateById
};
```
**Explanation:** Export all certificate functions.

---

## Middleware

*Middleware functions process requests before they reach controllers.*

### 13. `middleware/auth.js` - Authentication Middleware

```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');
```
**Explanation:** Import JWT library and User model.

```javascript
const auth = async (req, res, next) => {
```
**Explanation:**
- Middleware function
- `next` is a function that passes control to next middleware/controller

```javascript
    try {
        let token;
```
**Explanation:** Declare variable for token.

```javascript
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
```
**Explanation:**
- Check if Authorization header exists
- Format expected: "Bearer eyJhbGciOiJIUzI1NiIsInR..."
- `.split(' ')` splits into ["Bearer", "actual_token"]
- `[1]` gets the second part (the token)

```javascript
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided, authorization denied'
            });
        }
```
**Explanation:** Return error if no token found.

```javascript
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
```
**Explanation:**
- Verify token is valid and not expired
- Decode the payload (gets the userId we put in)
- Throws error if token is invalid or expired

```javascript
        const user = await User.findById(decoded.userId).select('-password');
```
**Explanation:**
- Get user from database using ID from token
- Exclude password from result

```javascript
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found, authorization denied'
            });
        }
```
**Explanation:** Return error if user doesn't exist (maybe deleted).

```javascript
        req.user = user;
```
**Explanation:**
- **ATTACH USER TO REQUEST**
- Now all subsequent middleware/controllers can access `req.user`
- This is how we know who is logged in

```javascript
        next();
```
**Explanation:**
- Call next middleware/controller
- If we don't call this, request hangs

```javascript
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token is not valid',
            error: error.message
        });
    }
};
```
**Explanation:** Catch errors (invalid token, etc.).

```javascript
module.exports = auth;
```
**Explanation:** Export the middleware.

---

### 14. `middleware/roleCheck.js` - Role-Based Access Control

```javascript
const roleCheck = (...allowedRoles) => {
```
**Explanation:**
- Higher-order function that returns middleware
- `...allowedRoles` - Array of allowed roles using spread operator
- Example usage: `roleCheck('instructor', 'organization')`

```javascript
    return (req, res, next) => {
```
**Explanation:** Return the actual middleware function.

```javascript
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
```
**Explanation:**
- Check if user is authenticated (set by auth middleware)
- This should never happen if auth middleware runs first

```javascript
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`
            });
        }
```
**Explanation:**
- Check if user's role is in allowed roles
- `includes()` checks if array contains value
- Return detailed error showing what's required vs what they have

```javascript
        next();
```
**Explanation:** User has correct role, continue to controller.

```javascript
    };
};
```
**Explanation:** Close the function.

```javascript
module.exports = roleCheck;
```
**Explanation:** Export the higher-order function.

---

## Routes

*Routes define HTTP endpoints and connect them to controllers.*

### 15. `routes/auth.routes.js` - Authentication Routes

```javascript
const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
```
**Explanation:**
- Create Express router
- Import controller functions

```javascript
router.post('/register', register);
```
**Explanation:**
- Define POST route at `/api/auth/register`
- When hit, call `register` controller function

```javascript
router.post('/login', login);
```
**Explanation:**
- Define POST route at `/api/auth/login`
- When hit, call `login` controller function

```javascript
module.exports = router;
```
**Explanation:** Export router to use in main server.

---

### 16. `routes/user.routes.js` - User Routes

```javascript
const express = require('express');
const router = express.Router();
const { setupBankAccount, getBalance, getProfile } = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
```
**Explanation:** Import router, controllers, and middleware.

```javascript
router.post('/bank-account', auth, roleCheck('learner'), setupBankAccount);
```
**Explanation:**
- Route: POST `/api/users/bank-account`
- `auth` runs first (checks if logged in)
- `roleCheck('learner')` runs second (only learners can setup bank)
- `setupBankAccount` runs last (does the actual work)
- Middleware runs LEFT TO RIGHT

```javascript
router.get('/balance', auth, getBalance);
```
**Explanation:**
- Route: GET `/api/users/balance`
- Only requires authentication (any role can check balance)

```javascript
router.get('/profile', auth, getProfile);
```
**Explanation:**
- Route: GET `/api/users/profile`
- Authenticated users can get their profile

```javascript
module.exports = router;
```
**Explanation:** Export router.

---

### 17. `routes/course.routes.js` - Course Routes

```javascript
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
```
**Explanation:** Import dependencies.

```javascript
router.get('/', getAllCourses);
```
**Explanation:**
- Route: GET `/api/courses`
- **PUBLIC** - No authentication required
- Anyone can browse courses

```javascript
router.get('/:id', getCourseById);
```
**Explanation:**
- Route: GET `/api/courses/:id`
- `:id` is a URL parameter (e.g., `/api/courses/12345`)
- **PUBLIC** - Anyone can view course details

```javascript
router.post('/', auth, roleCheck('instructor'), createCourse);
```
**Explanation:**
- Route: POST `/api/courses`
- Must be authenticated instructor to upload

```javascript
router.get('/:id/materials', auth, roleCheck('learner'), getCourseMaterials);
```
**Explanation:**
- Route: GET `/api/courses/:id/materials`
- Only authenticated learners can access
- Controller checks if they're enrolled

```javascript
module.exports = router;
```
**Explanation:** Export router.

---

### 18. `routes/transaction.routes.js` - Transaction Routes

```javascript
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
```
**Explanation:** Import dependencies.

```javascript
router.post('/purchase', auth, roleCheck('learner'), purchaseCourse);
```
**Explanation:**
- Route: POST `/api/transactions/purchase`
- Only learners can purchase courses

```javascript
router.get('/pending', auth, roleCheck('instructor'), getPendingTransactions);
```
**Explanation:**
- Route: GET `/api/transactions/pending`
- Only instructors can view pending transactions

```javascript
router.post('/:id/validate', auth, roleCheck('instructor'), validateTransaction);
```
**Explanation:**
- Route: POST `/api/transactions/:id/validate`
- Only instructors can validate transactions
- `:id` is the transaction ID

```javascript
router.get('/history', auth, getTransactionHistory);
```
**Explanation:**
- Route: GET `/api/transactions/history`
- All authenticated users can view their transaction history

```javascript
module.exports = router;
```
**Explanation:** Export router.

---

### 19. `routes/certificate.routes.js` - Certificate Routes

```javascript
const express = require('express');
const router = express.Router();
const {
    completeCourse,
    getCertificates,
    getCertificateById
} = require('../controllers/certificateController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
```
**Explanation:** Import dependencies.

```javascript
router.post('/complete/:enrollmentId', auth, roleCheck('learner'), completeCourse);
```
**Explanation:**
- Route: POST `/api/certificates/complete/:enrollmentId`
- Only learners can complete courses
- `:enrollmentId` is the enrollment ID parameter

```javascript
router.get('/', auth, roleCheck('learner'), getCertificates);
```
**Explanation:**
- Route: GET `/api/certificates`
- Only learners can get their certificates list

```javascript
router.get('/:id', auth, getCertificateById);
```
**Explanation:**
- Route: GET `/api/certificates/:id`
- All authenticated users can view certificates
- Controller handles permission checking

```javascript
module.exports = router;
```
**Explanation:** Export router.

---

## Main Server

### 20. `server.js` - Express Application

```javascript
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/database');
```
**Explanation:**
- Import Express framework
- Import dotenv to load environment variables
- Import CORS middleware (allows frontend to access API)
- Import database connection function

```javascript
dotenv.config();
```
**Explanation:**
- Load all variables from `.env` file
- Makes them available via `process.env.VARIABLE_NAME`

```javascript
const app = express();
```
**Explanation:** Create Express application instance.

```javascript
connectDB();
```
**Explanation:** Connect to MongoDB database.

```javascript
app.use(cors());
```
**Explanation:**
- Enable CORS (Cross-Origin Resource Sharing)
- Allows frontend (running on different port) to make requests
- Without this, browser blocks API requests

```javascript
app.use(express.json());
```
**Explanation:**
- Parse JSON request bodies
- Without this, `req.body` would be undefined
- Essential for POST/PUT requests

```javascript
app.use(express.urlencoded({ extended: true }));
```
**Explanation:**
- Parse URL-encoded request bodies (like form submissions)
- `extended: true` allows rich objects and arrays

```javascript
app.use(express.static('public'));
```
**Explanation:**
- Serve static files from 'public' folder
- Makes our HTML/CSS/JS frontend accessible
- Files in /public/ are served at root URL

```javascript
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const courseRoutes = require('./routes/course.routes');
const transactionRoutes = require('./routes/transaction.routes');
const certificateRoutes = require('./routes/certificate.routes');
```
**Explanation:** Import all route modules.

```javascript
app.use('/api/auth', authRoutes);
```
**Explanation:**
- Mount auth routes at `/api/auth`
- Routes defined as `/register` become `/api/auth/register`

```javascript
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/certificates', certificateRoutes);
```
**Explanation:** Mount all other route modules with their prefixes.

```javascript
app.get('/', (req, res) => {
    res.json({
        message: 'LMS API Server',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            courses: '/api/courses',
            transactions: '/api/transactions',
            certificates: '/api/certificates'
        }
    });
});
```
**Explanation:**
- Root endpoint
- Returns API information
- Helps developers know what endpoints are available

```javascript
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});
```
**Explanation:**
- **404 Handler** - Catches all undefined routes
- Must be defined AFTER all other routes
- Returns 404 for any unmatched URL

```javascript
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});
```
**Explanation:**
- **Error Handler** - Catches all errors
- Four parameters make it an error handler
- Logs error to console
- Returns generic error message (detailed in development)

```javascript
const PORT = process.env.PORT || 5000;
```
**Explanation:**
- Get port from environment variable
- Default to 5000 if not set

```javascript
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});
```
**Explanation:**
- Start server listening on specified port
- Callback runs when server is ready
- Logs confirmation messages

---

This completes the comprehensive code explanation! Every line of your LMS API has been documented with clear explanations of what it does and why.

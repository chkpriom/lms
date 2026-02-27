# LMS API - Complete Code Explanation (Part 2)

## Controllers (Continued)

### 9. `controllers/userController.js` - User Management Logic

```javascript
const User = require('../models/User');
```
**Explanation:** Import User model to interact with user data.

#### setupBankAccount Function

```javascript
const setupBankAccount = async (req, res) => {
```
**Explanation:** Function for learners to set up their bank account information.

```javascript
  try {
    const { accountNumber, secret } = req.body;
```
**Explanation:** Extract bank details from request body sent by client.

```javascript
    if (!accountNumber || !secret) {
      return res.status(400).json({
        success: false,
        message: 'Please provide account number and secret'
      });
    }
```
**Explanation:**
- Validate that both fields are provided
- Return error if either is missing

```javascript
    const user = await User.findById(req.user._id);
```
**Explanation:**
- Get current user from database
- `req.user._id` comes from auth middleware (decoded from JWT token)

```javascript
    user.bankAccount = {
      accountNumber,
      secret
    };
```
**Explanation:**
- Set the bank account details in user document
- Updates the nested `bankAccount` object

```javascript
    if (user.balance === 0) {
      user.balance = 10000;
    }
```
**Explanation:**
- **REWARD**: If user has no balance, give them $10,000 as initial balance
- This encourages new learners to set up their bank account

```javascript
    await user.save();
```
**Explanation:**
- Save changes to database
- `await` ensures save completes before continuing

```javascript
    res.status(200).json({
      success: true,
      message: 'Bank account setup successfully. You received $10,000 as initial balance!',
      data: {
        bankAccount: {
          accountNumber: user.bankAccount.accountNumber
        },
        balance: user.balance
      }
    });
```
**Explanation:**
- Send success response
- Return account number (but not the secret for security)
- Return new balance

```javascript
  } catch (error) {
    console.error('Bank account setup error:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting up bank account',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
```
**Explanation:** Error handling with logging.

#### getBalance Function

```javascript
const getBalance = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('balance name role');
```
**Explanation:**
- Get user from database
- `.select('balance name role')` - Only retrieve these fields (optimization)
- Excludes password and other sensitive data

```javascript
        res.status(200).json({
            success: true,
            data: {
                name: user.name,
                role: user.role,
                balance: user.balance
            }
        });
```
**Explanation:** Return user's balance and basic info.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching balance',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### getProfile Function

```javascript
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
```
**Explanation:**
- Get full user profile
- `.select('-password')` - Exclude password field (minus sign means exclude)

```javascript
        res.status(200).json({
            success: true,
            data: {
                user
            }
        });
```
**Explanation:** Return complete user data (without password).

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

```javascript
module.exports = {
    setupBankAccount,
    getBalance,
    getProfile
};
```
**Explanation:** Export all three functions.

---

### 10. `controllers/courseController.js` - Course Management Logic

```javascript
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
```
**Explanation:** Import models needed for course operations.

#### getAllCourses Function

```javascript
const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find()
            .populate('instructor', 'name email')
            .select('-materials');
```
**Explanation:**
- `Course.find()` - Get ALL courses from database
- `.populate('instructor', 'name email')` - Replace instructor ID with actual instructor data (only name and email)
- `.select('-materials')` - Exclude materials (they're only for enrolled students)

```javascript
        res.status(200).json({
            success: true,
            count: courses.length,
            data: {
                courses
            }
        });
```
**Explanation:** Return all courses with count.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching courses',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### getCourseById Function

```javascript
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('instructor', 'name email')
            .select('-materials');
```
**Explanation:**
- `req.params.id` - Course ID from URL (e.g., `/api/courses/12345`)
- Same populate and select as getAllCourses

```javascript
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
```
**Explanation:** Return 404 if course doesn't exist.

```javascript
        res.status(200).json({
            success: true,
            data: {
                course
            }
        });
```
**Explanation:** Return course data.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### createCourse Function

```javascript
const createCourse = async (req, res) => {
    try {
        const { title, description, price, materials } = req.body;
```
**Explanation:** Extract course data from request.

```javascript
        const uploadPayment = parseInt(process.env.INSTRUCTOR_UPLOAD_PAYMENT) || 5000;
```
**Explanation:**
- Get upload payment amount from environment variable
- Default to $5,000 if not set
- `parseInt()` converts string to number

```javascript
        const organization = await User.findOne({ role: 'organization' });
```
**Explanation:** Find the organization account (there should be only one).

```javascript
        if (organization.balance < uploadPayment) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient organization funds to pay instructor'
            });
        }
```
**Explanation:**
- Check if organization has enough money
- Prevent creating course if can't pay instructor

```javascript
        const course = await Course.create({
            title,
            description,
            instructor: req.user._id,
            price,
            materials,
            uploadPayment
        });
```
**Explanation:**
- Create new course in database
- `req.user._id` is the logged-in instructor's ID

```javascript
        const instructor = await User.findById(req.user._id);
        instructor.balance += uploadPayment;
        await instructor.save();
```
**Explanation:**
- Add upload payment to instructor's balance
- Save the updated balance

```javascript
        organization.balance -= uploadPayment;
        await organization.save();
```
**Explanation:**
- Deduct payment from organization's balance
- This is the "cost" of running the LMS

```javascript
        res.status(201).json({
            success: true,
            message: `Course created successfully. You received ${uploadPayment} as upload payment.`,
            data: {
                course,
                uploadPayment,
                newBalance: instructor.balance
            }
        });
```
**Explanation:**
- `status(201)` - Created
- Return course, payment amount, and new balance

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating course',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### getCourseMaterials Function

```javascript
const getCourseMaterials = async (req, res) => {
    try {
        const enrollment = await Enrollment.findOne({
            learner: req.user._id,
            course: req.params.id
        });
```
**Explanation:**
- Check if user is enrolled in this course
- Must match BOTH learner ID and course ID

```javascript
        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You must purchase this course to access materials'
            });
        }
```
**Explanation:**
- `status(403)` - Forbidden (not allowed)
- Return error if not enrolled

```javascript
        const course = await Course.findById(req.params.id)
            .populate('instructor', 'name email');
```
**Explanation:** Get full course with materials.

```javascript
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
```
**Explanation:** Check if course exists.

```javascript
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
```
**Explanation:**
- Return course materials (text, audio, video, MCQs)
- Return enrollment info (when enrolled, completion status)

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course materials',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

```javascript
module.exports = {
    getAllCourses,
    getCourseById,
    createCourse,
    getCourseMaterials
};
```
**Explanation:** Export all course functions.

---

### 11. `controllers/transactionController.js` - Transaction Logic

```javascript
const Transaction = require('../models/Transaction');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
```
**Explanation:** Import all models needed for transaction processing.

#### purchaseCourse Function

```javascript
const purchaseCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
```
**Explanation:** Get course ID from request.

```javascript
        const course = await Course.findById(courseId);
```
**Explanation:** Find the course being purchased.

```javascript
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
```
**Explanation:** Return error if course doesn't exist.

```javascript
        const existingEnrollment = await Enrollment.findOne({
            learner: req.user._id,
            course: courseId
        });
```
**Explanation:**
- Check if user already purchased this course
- Prevent duplicate purchases

```javascript
        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'You have already purchased this course'
            });
        }
```
**Explanation:** Return error if already enrolled.

```javascript
        const learner = await User.findById(req.user._id);
```
**Explanation:** Get learner's data.

```javascript
        if (!learner.bankAccount || !learner.bankAccount.accountNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please set up your bank account first'
            });
        }
```
**Explanation:**
- Check if learner has bank account
- They need it to make purchases

```javascript
        if (learner.balance < course.price) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance'
            });
        }
```
**Explanation:**
- Check if learner has enough money
- Prevent purchase if balance too low

```javascript
        const transaction = await Transaction.create({
            learner: req.user._id,
            course: courseId,
            amount: course.price,
            status: 'pending',
            bankDetails: {
                fromAccount: learner.bankAccount.accountNumber,
                toAccount: 'LMS_ORG_ACCOUNT'
            }
        });
```
**Explanation:**
- Create transaction record
- Status starts as 'pending' (waiting for instructor)
- Store bank details for record

```javascript
        res.status(201).json({
            success: true,
            message: 'Purchase request created. Waiting for instructor validation.',
            data: {
                transaction: {
                    id: transaction._id,
                    course: course.title,
                    amount: transaction.amount,
                    status: transaction.status,
                    createdAt: transaction.createdAt
                }
            }
        });
```
**Explanation:** Return transaction details.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing purchase',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### getPendingTransactions Function

```javascript
const getPendingTransactions = async (req, res) => {
    try {
        const courses = await Course.find({ instructor: req.user._id }).select('_id');
```
**Explanation:**
- Find all courses taught by this instructor
- Only get IDs (optimization)

```javascript
        const courseIds = courses.map(course => course._id);
```
**Explanation:**
- Extract just the IDs into an array
- `.map()` transforms array: [{_id:'123'}, {_id:'456'}] => ['123', '456']

```javascript
        const transactions = await Transaction.find({
            course: { $in: courseIds },
            status: 'pending'
        })
            .populate('learner', 'name email')
            .populate('course', 'title price')
            .sort('-createdAt');
```
**Explanation:**
- Find transactions where:
  - Course is in instructor's course list (`$in` is MongoDB operator)
  - Status is 'pending'
- Populate learner and course data
- `.sort('-createdAt')` - Newest first (minus means descending)

```javascript
        res.status(200).json({
            success: true,
            count: transactions.length,
            data: {
                transactions
            }
        });
```
**Explanation:** Return pending transactions with count.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching pending transactions',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

#### validateTransaction Function

This is the most complex function - it handles the complete payment flow.

```javascript
const validateTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id)
            .populate('course')
            .populate('learner');
```
**Explanation:**
- Get transaction by ID
- Populate course and learner data

```javascript
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }
```
**Explanation:** Check if transaction exists.

```javascript
        if (transaction.course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only validate transactions for your own courses'
            });
        }
```
**Explanation:**
- Security check: Instructor can only validate their own course transactions
- `.toString()` converts ObjectId to string for comparison

```javascript
        if (transaction.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Transaction is already ${transaction.status}`
            });
        }
```
**Explanation:**
- Can only validate pending transactions
- Prevent double-validation

```javascript
        const learner = await User.findById(transaction.learner._id);
```
**Explanation:** Get fresh learner data.

```javascript
        if (!learner.bankAccount || !learner.bankAccount.accountNumber) {
            transaction.status = 'failed';
            await transaction.save();

            return res.status(400).json({
                success: false,
                message: 'Learner bank account not found. Transaction failed.'
            });
        }
```
**Explanation:**
- Verify learner has bank account
- Mark transaction as failed if not

```javascript
        transaction.status = 'validated';
        transaction.validatedBy = req.user._id;
        await transaction.save();
```
**Explanation:**
- Update status to 'validated'
- Record which instructor validated it

```javascript
        learner.balance -= transaction.amount;
        await learner.save();
```
**Explanation:**
- **DEDUCT** money from learner's balance
- This is the payment

```javascript
        const instructor = await User.findById(req.user._id);
        instructor.balance += transaction.amount;
        await instructor.save();
```
**Explanation:**
- **ADD** money to instructor's balance
- Money transferred from learner to instructor

```javascript
        transaction.status = 'completed';
        transaction.completedAt = new Date();
        await transaction.save();
```
**Explanation:**
- Final status: 'completed'
- Record completion timestamp

```javascript
        const enrollment = await Enrollment.create({
            learner: transaction.learner._id,
            course: transaction.course._id,
            transaction: transaction._id
        });
```
**Explanation:**
- **CREATE ENROLLMENT** - Learner now has access to course
- This is the "reward" for successful payment

```javascript
        transaction.enrollment = enrollment._id;
        await transaction.save();
```
**Explanation:**
- Save enrollment ID in transaction
- Makes it easy to find enrollment for certificates

```javascript
        res.status(200).json({
            success: true,
            message: 'Transaction validated and completed successfully',
            data: {
                transaction: {
                    id: transaction._id,
                    status: transaction.status,
                    amount: transaction.amount,
                    completedAt: transaction.completedAt
                },
                enrollment: {
                    id: enrollment._id,
                    enrolledAt: enrollment.enrolledAt
                },
                balances: {
                    learnerBalance: learner.balance,
                    instructorBalance: instructor.balance
                }
            }
        });
```
**Explanation:** Return complete transaction details with updated balances.

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error validating transaction',
            error: error.message
        });
    }
};
```
**Explanation:** Error handling.

---

I'll continue in the next response with the middleware, routes, and server explanations. This is getting quite comprehensive!

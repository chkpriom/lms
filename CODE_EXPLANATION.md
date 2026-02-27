# LMS API - Complete Code Explanation

This document provides a detailed, line-by-line explanation of every file in the LMS API project.

---

## Table of Contents

1. [Configuration Files](#configuration-files)
2. [Database Models](#database-models)
3. [Controllers](#controllers)
4. [Middleware](#middleware)
5. [Routes](#routes)
6. [Main Server](#main-server)
7. [Database Seeding](#database-seeding)
8. [Frontend](#frontend)

---

## Configuration Files

### 1. `.env` - Environment Variables

```env
PORT=5000
```
**Explanation:** Defines which port the Express server will listen on. The server will be accessible at `http://localhost:5000`.

```env
MONGODB_URI=mongodb://localhost:27017/lms_api
```
**Explanation:** MongoDB connection string. 
- `mongodb://` - Protocol for MongoDB connections
- `localhost:27017` - MongoDB server address (running in Docker)
- `/lms_api` - Database name that will be created/used

```env
JWT_SECRET=your_jwt_secret_key_change_in_production_2024
```
**Explanation:** Secret key used to sign and verify JWT (JSON Web Tokens). This should be a long, random string in production. Used for authentication security.

```env
NODE_ENV=development
```
**Explanation:** Defines the environment. When set to `development`, the API returns detailed error messages. In production, this would be set to `production` to hide sensitive error details.

```env
ORGANIZATION_INITIAL_BALANCE=100000
```
**Explanation:** How much money the LMS organization starts with. Set to $100,000. This is used when seeding the database.

```env
INSTRUCTOR_UPLOAD_PAYMENT=5000
```
**Explanation:** How much instructors get paid when they upload a new course. Set to $5,000. Deducted from organization balance.

---

### 2. `config/database.js` - Database Connection

```javascript
const mongoose = require('mongoose');
```
**Explanation:** Import Mongoose library. Mongoose is an ODM (Object Data Modeling) library for MongoDB. It provides a schema-based solution to model data.

```javascript
const connectDB = async () => {
```
**Explanation:** Define an asynchronous function called `connectDB`. The `async` keyword allows us to use `await` inside it for handling promises.

```javascript
    try {
```
**Explanation:** Start a try-catch block to handle any errors that might occur during database connection.

```javascript
        await mongoose.connect(process.env.MONGODB_URI);
```
**Explanation:** 
- `await` - Wait for the connection to complete before continuing
- `mongoose.connect()` - Mongoose method to connect to MongoDB
- `process.env.MONGODB_URI` - Get the connection string from environment variables (.env file)

```javascript
        console.log('MongoDB Connected Successfully');
```
**Explanation:** If connection succeeds, print success message to console for debugging.

```javascript
    } catch (error) {
```
**Explanation:** If any error occurs in the try block, catch it here.

```javascript
        console.error('MongoDB connection error:', error);
```
**Explanation:** Print the error to console with a descriptive message.

```javascript
        process.exit(1);
```
**Explanation:** 
- `process.exit(1)` - Terminate the Node.js process
- `1` indicates the process exited with an error (0 would mean success)
- This ensures the server doesn't run without a database connection

```javascript
    }
};
```
**Explanation:** Close the function definition.

```javascript
module.exports = connectDB;
```
**Explanation:** Export the `connectDB` function so other files can import and use it. This is CommonJS module syntax.

---

## Database Models

### 3. `models/User.js` - User Schema

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
```
**Explanation:** 
- Import Mongoose for creating the database schema
- Import bcryptjs for password hashing (security library)

```javascript
const userSchema = new mongoose.Schema({
```
**Explanation:** Create a new Mongoose schema. A schema defines the structure of documents in a MongoDB collection.

```javascript
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true
    },
```
**Explanation:**
- `name` - Field name for user's full name
- `type: String` - Data type must be a string
- `required: [true, 'message']` - This field is mandatory, show error message if missing
- `trim: true` - Automatically remove whitespace from beginning and end

```javascript
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        trim: true
    },
```
**Explanation:**
- `email` - Field for user's email address
- `unique: true` - No two users can have the same email (Creates database index)
- `lowercase: true` - Convert to lowercase before saving (ensures case-insensitive comparison)

```javascript
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6
    },
```
**Explanation:**
- `password` - Field for user's password (will be hashed)
- `minlength: 6` - Password must be at least 6 characters

```javascript
    role: {
        type: String,
        enum: ['instructor', 'learner', 'organization'],
        required: true
    },
```
**Explanation:**
- `role` - User's role in the system
- `enum: [...]` - Only these three values are allowed. Any other value will be rejected.

```javascript
    balance: {
        type: Number,
        default: 0
    },
```
**Explanation:**
- `balance` - User's account balance in dollars
- `default: 0` - If not specified, start with $0

```javascript
    bankAccount: {
        accountNumber: String,
        secret: String
    },
```
**Explanation:**
- `bankAccount` - Nested object for bank details (only for learners)
- `accountNumber` and `secret` - Simulated bank credentials
- These are optional fields (no `required: true`)

```javascript
    createdAt: {
        type: Date,
        default: Date.now
    }
```
**Explanation:**
- `createdAt` - Timestamp when user was created
- `default: Date.now` - Automatically set to current time when user is created

```javascript
});
```
**Explanation:** Close the schema definition.

```javascript
userSchema.pre('save', async function() {
```
**Explanation:**
- `pre('save', ...)` - Mongoose middleware that runs BEFORE saving a user
- `async function()` - Asynchronous function
- `this` refers to the user document being saved

```javascript
    if (!this.isModified('password')) {
        return;
    }
```
**Explanation:**
- Check if password was modified
- If password wasn't changed (e.g., updating email only), skip hashing
- `return` exits the function early

```javascript
    const salt = await bcrypt.genSalt(10);
```
**Explanation:**
- Generate a "salt" for password hashing
- Salt is random data added to password before hashing
- `10` is the number of rounds (higher = more secure but slower)

```javascript
    this.password = await bcrypt.hash(this.password, salt);
```
**Explanation:**
- Hash the password using bcrypt
- `this.password` - Original plain text password
- Result is a secure hash that replaces the original password
- This ensures passwords are NEVER stored in plain text

```javascript
});
```
**Explanation:** Close the pre-save middleware function.

```javascript
userSchema.methods.comparePassword = async function(candidatePassword) {
```
**Explanation:**
- Add a custom method to the user schema
- `methods` adds instance methods (available on each user document)
- Used to verify passwords during login

```javascript
    return await bcrypt.compare(candidatePassword, this.password);
```
**Explanation:**
- `bcrypt.compare()` - Securely compare plain text password with hashed password
- `candidatePassword` - Password user entered during login
- `this.password` - Hashed password from database
- Returns `true` if passwords match, `false` otherwise

```javascript
};
```
**Explanation:** Close the method definition.

```javascript
module.exports = mongoose.model('User', userSchema);
```
**Explanation:**
- Create a Mongoose model from the schema
- `'User'` - Model name (collection will be 'users' in MongoDB)
- Export it so other files can use it
- This model provides methods like `.create()`, `.find()`, `.findById()`, etc.

---

### 4. `models/Course.js` - Course Schema

```javascript
const mongoose = require('mongoose');
```
**Explanation:** Import Mongoose to create the course schema.

```javascript
const courseSchema = new mongoose.Schema({
```
**Explanation:** Define the structure of a course document.

```javascript
    title: {
        type: String,
        required: [true, 'Please provide a course title'],
        trim: true
    },
```
**Explanation:**
- `title` - Course name (e.g., "Introduction to Web Development")
- Required field with custom error message
- Whitespace trimmed automatically

```javascript
    description: {
        type: String,
        required: [true, 'Please provide a course description']
    },
```
**Explanation:**
- `description` - Detailed explanation of what the course teaches
- Required field

```javascript
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
```
**Explanation:**
- `instructor` - Reference to the instructor who created this course
- `mongoose.Schema.Types.ObjectId` - Stores MongoDB ObjectId
- `ref: 'User'` - References the User model (creates a relationship)
- This allows us to "populate" instructor data later

```javascript
    price: {
        type: Number,
        required: [true, 'Please provide a price'],
        min: 0
    },
```
**Explanation:**
- `price` - How much the course costs in dollars
- `min: 0` - Price cannot be negative

```javascript
    materials: {
        text: String,
        audio: String,
        video: String,
        mcq: [{
            question: String,
            options: [String],
            correctAnswer: Number
        }]
    },
```
**Explanation:**
- `materials` - Course content (nested object)
- `text` - Written course content
- `audio` - URL to audio file
- `video` - URL to video file
- `mcq` - Array of multiple choice questions
  - `question` - The question text
  - `options` - Array of possible answers
  - `correctAnswer` - Index of correct answer (0, 1, 2, or 3)

```javascript
    uploadPayment: {
        type: Number,
        default: 0
    },
```
**Explanation:**
- `uploadPayment` - Amount instructor was paid for uploading this course
- Stored for record-keeping
- Default is 0 if not specified

```javascript
    createdAt: {
        type: Date,
        default: Date.now
    }
```
**Explanation:**
- `createdAt` - When the course was uploaded
- Automatically set to current date/time

```javascript
});
```
**Explanation:** Close schema definition.

```javascript
module.exports = mongoose.model('Course', courseSchema);
```
**Explanation:**
- Create and export the Course model
- Collection name in MongoDB will be 'courses'

---

### 5. `models/Transaction.js` - Transaction Schema

```javascript
const mongoose = require('mongoose');
```
**Explanation:** Import Mongoose for schema creation.

```javascript
const transactionSchema = new mongoose.Schema({
```
**Explanation:** Define transaction structure for course purchases.

```javascript
    learner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
```
**Explanation:**
- `learner` - Reference to the user buying the course
- Linked to User model
- Required (every transaction must have a learner)

```javascript
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
```
**Explanation:**
- `course` - Reference to the course being purchased
- Linked to Course model

```javascript
    amount: {
        type: Number,
        required: true
    },
```
**Explanation:**
- `amount` - How much money is being transferred
- Copies the course price at time of purchase

```javascript
    status: {
        type: String,
        enum: ['pending', 'validated', 'completed', 'failed'],
        default: 'pending'
    },
```
**Explanation:**
- `status` - Current state of the transaction
- Transaction lifecycle:
  1. `pending` - Just created, waiting for instructor
  2. `validated` - Instructor approved it
  3. `completed` - Money transferred, enrollment created
  4. `failed` - Something went wrong
- Starts as 'pending'

```javascript
    bankDetails: {
        fromAccount: String,
        toAccount: String
    },
```
**Explanation:**
- `bankDetails` - Simulated bank information
- `fromAccount` - Learner's account number
- `toAccount` - Where money goes (LMS organization account)

```javascript
    validatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
```
**Explanation:**
- `validatedBy` - Which instructor approved the transaction
- Reference to User model (instructor)
- Optional (null until validated)

```javascript
    completedAt: {
        type: Date
    },
```
**Explanation:**
- `completedAt` - Timestamp when transaction finished
- Only set when status becomes 'completed'

```javascript
    enrollment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Enrollment'
    }
```
**Explanation:**
- `enrollment` - Reference to the enrollment created after successful payment
- Linked to Enrollment model
- Used to find enrollment ID for certificate generation

```javascript
}, {
    timestamps: true
});
```
**Explanation:**
- Close schema definition
- `timestamps: true` - Automatically adds `createdAt` and `updatedAt` fields

```javascript
module.exports = mongoose.model('Transaction', transactionSchema);
```
**Explanation:** Export the Transaction model.

---

### 6. `models/Enrollment.js` - Enrollment Schema

```javascript
const mongoose = require('mongoose');
```
**Explanation:** Import Mongoose.

```javascript
const enrollmentSchema = new mongoose.Schema({
```
**Explanation:** Define enrollment structure (links learners to purchased courses).

```javascript
    learner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
```
**Explanation:**
- `learner` - Student enrolled in the course
- Reference to User model

```javascript
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
```
**Explanation:**
- `course` - Which course they're enrolled in
- Reference to Course model

```javascript
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: true
    },
```
**Explanation:**
- `transaction` - The payment transaction that created this enrollment
- Links back to the purchase record

```javascript
    enrolledAt: {
        type: Date,
        default: Date.now
    },
```
**Explanation:**
- `enrolledAt` - When learner enrolled (completed purchase)
- Automatically set to current time

```javascript
    completed: {
        type: Boolean,
        default: false
    }
```
**Explanation:**
- `completed` - Has the learner finished the course?
- Starts as `false`
- Set to `true` when learner marks course complete

```javascript
});
```
**Explanation:** Close schema definition.

```javascript
module.exports = mongoose.model('Enrollment', enrollmentSchema);
```
**Explanation:** Export Enrollment model.

---

### 7. `models/Certificate.js` - Certificate Schema

```javascript
const mongoose = require('mongoose');
```
**Explanation:** Import Mongoose.

```javascript
const certificateSchema = new mongoose.Schema({
```
**Explanation:** Define certificate structure (proof of course completion).

```javascript
    learner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
```
**Explanation:**
- `learner` - Who earned this certificate
- Reference to User model

```javascript
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
```
**Explanation:**
- `course` - Which course was completed
- Reference to Course model

```javascript
    enrollment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Enrollment',
        required: true
    },
```
**Explanation:**
- `enrollment` - Links to the enrollment record
- Ensures certificate is tied to actual course purchase

```javascript
    certificateNumber: {
        type: String,
        required: true,
        unique: true
    },
```
**Explanation:**
- `certificateNumber` - Unique identifier for this certificate
- Format: "CERT-{timestamp}-{random}"
- Must be unique across all certificates

```javascript
    issuedAt: {
        type: Date,
        default: Date.now
    }
```
**Explanation:**
- `issuedAt` - When certificate was issued
- Automatically set to current date/time

```javascript
});
```
**Explanation:** Close schema definition.

```javascript
module.exports = mongoose.model('Certificate', certificateSchema);
```
**Explanation:** Export Certificate model.

---

## Controllers

*Controllers contain the business logic for each feature.*

### 8. `controllers/authController.js` - Authentication Logic

```javascript
const User = require('../models/User');
const jwt = require('jsonwebtoken');
```
**Explanation:**
- Import User model to interact with user database
- Import jsonwebtoken library for creating authentication tokens

```javascript
const generateToken = (userId) => {
```
**Explanation:** Helper function to create JWT tokens.

```javascript
    return jwt.sign(
        { userId }, 
        process.env.JWT_SECRET, 
        { expiresIn: '7d' }
    );
```
**Explanation:**
- `jwt.sign()` - Create a token
- `{ userId }` - Payload (data stored in token)
- `process.env.JWT_SECRET` - Secret key from .env file
- `{ expiresIn: '7d' }` - Token expires after 7 days
- Returns the signed token string

```javascript
};
```
**Explanation:** Close function.

```javascript
const register = async (req, res) => {
```
**Explanation:**
- Function to handle user registration
- `async` because it performs database operations
- `req` - Request object (contains user input)
- `res` - Response object (used to send response)

```javascript
    try {
```
**Explanation:** Start error handling block.

```javascript
        const { name, email, password, role } = req.body;
```
**Explanation:**
- Extract user data from request body
- Destructuring assignment for cleaner code
- `req.body` contains data sent by client

```javascript
        const existingUser = await User.findOne({ email });
```
**Explanation:**
- Check if user with this email already exists
- `await` waits for database query
- `findOne({ email })` - Find one user where email matches

```javascript
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
```
**Explanation:**
- If user exists, send error response
- `status(400)` - Bad Request HTTP status code
- `json({...})` - Send JSON response
- `return` stops execution here

```javascript
        const user = await User.create({
            name,
            email,
            password,
            role
        });
```
**Explanation:**
- Create new user in database
- Password will be automatically hashed by pre-save middleware
- Returns the created user document

```javascript
        const token = generateToken(user._id);
```
**Explanation:**
- Generate JWT token for the new user
- `user._id` is the MongoDB ObjectId

```javascript
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    balance: user.balance
                },
                token
            }
        });
```
**Explanation:**
- Send success response
- `status(201)` - Created (successful resource creation)
- Return user data (excluding password) and token
- Client will save token for future requests

```javascript
    } catch (error) {
```
**Explanation:** Catch any errors.

```javascript
        res.status(500).json({
            success: false,
            message: 'Server error during registration',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
```
**Explanation:**
- `status(500)` - Internal Server Error
- Only show error details in development mode
- In production, hide error details for security

```javascript
    }
};
```
**Explanation:** Close function.

```javascript
const login = async (req, res) => {
```
**Explanation:** Function to handle user login.

```javascript
    try {
        const { email, password } = req.body;
```
**Explanation:** Get email and password from request.

```javascript
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide both email and password'
            });
        }
```
**Explanation:**
- Validate that both fields are provided
- Return error if either is missing

```javascript
        const user = await User.findOne({ email });
```
**Explanation:** Find user by email.

```javascript
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
```
**Explanation:**
- `status(401)` - Unauthorized
- Don't specify if email or password is wrong (security best practice)

```javascript
        const isPasswordMatch = await user.comparePassword(password);
```
**Explanation:**
- Use the custom method we defined in User model
- Compares hashed passwords securely

```javascript
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
```
**Explanation:** Same error message if password is wrong.

```javascript
        const token = generateToken(user._id);
```
**Explanation:** Generate token for logged-in user.

```javascript
        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    balance: user.balance
                },
                token
            }
        });
```
**Explanation:**
- `status(200)` - OK (successful request)
- Return user data and token

```javascript
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error during login',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
```
**Explanation:** Error handling.

```javascript
module.exports = {
    register,
    login
};
```
**Explanation:** Export both functions so routes can use them.

---

I'll continue this in the next part. Would you like me to continue explaining the remaining controllers, middleware, routes, and frontend code?

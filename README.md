# LMS API Project

A comprehensive Learning Management System (LMS) API built with Node.js, Express, and MongoDB. This system manages three entities: **Instructors**, **E-commerce Organization**, and **Learners**, with features including course management, bank transaction simulation, and certificate issuance.

## 📋 Features

### Core Functionality
- **User Management**: Registration and authentication for Instructors, Learners, and Organization
- **Course Management**: 5 pre-loaded courses with comprehensive materials (text, audio, video, MCQs)
- **Transaction System**: Simulated bank transactions for course purchases
- **Payment Flow**: Instructor validation of transactions with automatic balance transfers
- **Certificate System**: Automatic certificate generation upon course completion
- **Balance Tracking**: Real-time balance checking for all entities

### User Roles
- **Learner**: Can browse courses, purchase courses, access materials, and earn certificates
- **Instructor**: Can upload courses, validate transactions, and receive payments
- **Organization**: Manages the LMS platform and pays instructors for course uploads

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- Docker (for MongoDB)
- npm or yarn

### Installation

1. **Clone and navigate to the project**
```bash
cd /path/to/Project2_API
```

2. **Install dependencies**
```bash
npm install
```

3. **Start MongoDB with Docker**
```bash
docker run -d --name mongodb-lms -p 27017:27017 mongo:latest
```

4. **Set up environment variables**  
The `.env` file is already configured with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lms_api
JWT_SECRET=your_jwt_secret_key_change_in_production_2024
NODE_ENV=development
ORGANIZATION_INITIAL_BALANCE=100000
INSTRUCTOR_UPLOAD_PAYMENT=5000
```

5. **Seed the database**
```bash
npm run seed
```

This will create:
- 1 Organization account (balance: 100,000)
- 3 Instructor accounts
- 2 Sample learner accounts (with 10,000 and 15,000 initial balance)
- 5 Courses with complete materials

6. **Start the development server**
```bash
npm run dev
```

The server will run on `http://localhost:5000`

## 📚 Seeded Account Details

### Organization
- **Email**: `admin@lms.com`
- **Password**: `admin123`
- **Initial Balance**: 100,000 (after paying instructors: 75,000)

### Instructors
1. **Dr. Sarah Johnson**
   - Email: `sarah@lms.com`
   - Password: `instructor123`
   - Courses: 2

2. **Prof. Michael Chen**
   - Email: `michael@lms.com`
   - Password: `instructor123`
   - Courses: 2

3. **Dr. Emily Rodriguez**
   - Email: `emily@lms.com`
   - Password: `instructor123`
   - Courses: 1

### Sample Learners
1. **John Doe**
   - Email: `john@example.com`
   - Password: `learner123`
   - Balance: 10,000
   - Bank Account: 1234567890

2. **Jane Smith**
   - Email: `jane@example.com`
   - Password: `learner123`
   - Balance: 15,000
   - Bank Account: 0987654321

## 🎓 Available Courses

1. **Introduction to Web Development** - $1,500 (Dr. Sarah Johnson)
2. **Advanced Python Programming** - $2,000 (Prof. Michael Chen)
3. **Machine Learning Fundamentals** - $2,500 (Dr. Sarah Johnson)
4. **Mobile App Development with React Native** - $1,800 (Dr. Emily Rodriguez)
5. **Data Science with R** - $2,200 (Prof. Michael Chen)

## 🔄 Complete User Journey Example

### 1. Register as Learner
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Learner",
    "email": "learner@example.com",
    "password": "password123",
    "role": "learner"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "learner@example.com",
    "password": "password123"
  }'
```
Save the returned JWT token for subsequent requests.

### 3. Setup Bank Account
```bash
curl -X POST http://localhost:5000/api/users/bank-account \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "accountNumber": "1234567890",
    "secret": "mysecret"
  }'
```

### 4. Browse Courses
```bash
curl http://localhost:5000/api/courses
```

### 5. Purchase a Course
```bash
curl -X POST http://localhost:5000/api/transactions/purchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "courseId": "COURSE_ID_FROM_STEP_4"
  }'
```

### 6. Instructor Validates Transaction
```bash
# Login as instructor first
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah@lms.com",
    "password": "instructor123"
  }'

# Get pending transactions
curl http://localhost:5000/api/transactions/pending \
  -H "Authorization: Bearer INSTRUCTOR_TOKEN"

# Validate transaction
curl -X POST http://localhost:5000/api/transactions/TRANSACTION_ID/validate \
  -H "Authorization: Bearer INSTRUCTOR_TOKEN"
```

### 7. Access Course Materials
```bash
curl http://localhost:5000/api/courses/COURSE_ID/materials \
  -H "Authorization: Bearer LEARNER_TOKEN"
```

### 8. Complete Course & Get Certificate
```bash
# Complete the course
curl -X POST http://localhost:5000/api/certificates/complete/ENROLLMENT_ID \
  -H "Authorization: Bearer LEARNER_TOKEN"

# View your certificates
curl http://localhost:5000/api/certificates \
  -H "Authorization: Bearer LEARNER_TOKEN"
```

## 🧪 Testing

Run the automated test script:
```bash
chmod +x test_api.sh
./test_api.sh
```

This will test all major API endpoints and display results.

## 📊 Payment Flow

1. **Course Upload**: Instructor uploads course → Organization pays 5,000 to instructor
2. **Course Purchase**: Learner purchases course → Transaction created (pending status)
3. **Validation**: Instructor validates transaction → Money transferred from learner to instructor
4. **Enrollment**: Learner gets access to course materials
5. **Completion**: Learner completes course → Certificate issued

### Example Balance Changes
- **Organization**: 100,000 → 75,000 (paid 5 instructors × 5,000 each)
- **Instructor**: 0 → 5,000 (upload payment) → 6,500 (after 1,500 course sale)
- **Learner**: 10,000 → 8,500 (purchased 1,500 course)

## 📦 Project Structure

```
Project2_API/
├── config/
│   └── database.js           # MongoDB connection
├── controllers/
│   ├── authController.js     # Registration & login
│   ├── userController.js     # User management
│   ├── courseController.js   # Course CRUD
│   ├── transactionController.js  # Purchases & payments
│   └── certificateController.js  # Certificates
├── middleware/
│   ├── auth.js              # JWT authentication
│   └── roleCheck.js         # Role-based access control
├── models/
│   ├── User.js              # User schema
│   ├── Course.js            # Course schema
│   ├── Transaction.js       # Transaction schema
│   ├── Enrollment.js        # Enrollment schema
│   └── Certificate.js       # Certificate schema
├── routes/
│   ├── auth.routes.js       # Auth endpoints
│   ├── user.routes.js       # User endpoints
│   ├── course.routes.js     # Course endpoints
│   ├── transaction.routes.js # Transaction endpoints
│   └── certificate.routes.js # Certificate endpoints
├── seed/
│   └── seedData.js          # Database seeding script
├── server.js                # Main application entry
├── test_api.sh              # Automated testing script
├── .env                     # Environment configuration
└── package.json             # Dependencies
```

## 🔐 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based access control
- Protected routes with middleware
- Input validation

## 🛠️ Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with initial data

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `POST /api/users/bank-account` - Setup bank account (Learner)
- `GET /api/users/balance` - Get balance (All roles)
- `GET /api/users/profile` - Get profile (All roles)

### Courses
- `GET /api/courses` - Get all courses (Public)
- `GET /api/courses/:id` - Get course details (Public)
- `POST /api/courses` - Upload course (Instructor)
- `GET /api/courses/:id/materials` - Access materials (Enrolled learner)

### Transactions
- `POST /api/transactions/purchase` - Purchase course (Learner)
- `GET /api/transactions/pending` - Get pending transactions (Instructor)
- `POST /api/transactions/:id/validate` - Validate transaction (Instructor)
- `GET /api/transactions/history` - Transaction history (All roles)

### Certificates
- `POST /api/certificates/complete/:enrollmentId` - Complete course (Learner)
- `GET /api/certificates` - Get certificates (Learner)
- `GET /api/certificates/:id` - Get certificate details (All roles)

## 📖 Full API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed endpoint documentation with request/response examples.

## ✅ Requirements Fulfilled

- ✅ API-based website simulating LMS functionalities
- ✅ Three entities: Instructor, E-commerce Organization, Learner
- ✅ 5 courses hosted by the LMS system
- ✅ 3 instructors uploading courses
- ✅ Lump sum payment for instructors upon upload
- ✅ Learner registration and bank account setup
- ✅ Course browsing and purchase flow
- ✅ Bank transaction simulation
- ✅ Instructor validation of transactions
- ✅ Payment transfer mechanism
- ✅ Course access after purchase
- ✅ Certificate issuance upon completion
- ✅ Balance checking for all entities
- ✅ Implemented with Node.js and REST APIs

## 🎯 Showcase Ready

This project is fully functional and ready for demonstration:
- All endpoints tested and working
- Database seeded with realistic data
- Complete transaction flow implemented
- Automated test script available
- Comprehensive documentation

## 📄 License

ISC

## 👨‍💻 Author

Created for LMS API Project Submission

# LMS API - Detailed API Documentation

## Base URL
```
http://localhost:5000
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Authentication Endpoints

### Register User

**Endpoint:** `POST /api/auth/register`  
**Access:** Public  
**Description:** Register a new user (learner or instructor)

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "learner"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "692e75dea34266cf0341fca8",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "learner",
      "balance": 0
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Login User

**Endpoint:** `POST /api/auth/login`  
**Access:** Public  
**Description:** Login and receive JWT token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "692e75dea34266cf0341fca8",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "learner",
      "balance": 10000
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## User Management Endpoints

### Setup Bank Account

**Endpoint:** `POST /api/users/bank-account`  
**Access:** Private (Learner only)  
**Description:** Setup or update bank account information

**Request Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**
```json
{
  "accountNumber": "1234567890",
  "secret": "mysecret"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Bank account setup successfully",
  "data": {
    "bankAccount": {
      "accountNumber": "1234567890"
    }
  }
}
```

---

### Get Balance

**Endpoint:** `GET /api/users/balance`  
**Access:** Private (All roles)  
**Description:** Get current balance

**Request Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "name": "John Doe",
    "role": "learner",
    "balance": 8500
  }
}
```

---

### Get Profile

**Endpoint:** `GET /api/users/profile`  
**Access:** Private (All roles)  
**Description:** Get full user profile

**Request Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "bankAccount": {
        "accountNumber": "1234567890",
        "secret": "mysecret"
      },
      "_id": "692e75dea34266cf0341fca8",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "learner",
      "balance": 8500,
      "createdAt": "2025-12-02T05:15:10.149Z"
    }
  }
}
```

---

## Course Management Endpoints

### Get All Courses

**Endpoint:** `GET /api/courses`  
**Access:** Public  
**Description:** Get all available courses (materials excluded)

**Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "data": {
    "courses": [
      {
        "_id": "692e75dea34266cf0341fcac",
        "title": "Introduction to Web Development",
        "description": "Learn the fundamentals of web development...",
        "instructor": {
          "_id": "692e75dda34266cf0341fca2",
          "name": "Dr. Sarah Johnson",
          "email": "sarah@lms.com"
        },
        "price": 1500,
        "uploadPayment": 5000,
        "createdAt": "2025-12-02T05:15:10.316Z"
      }
    ]
  }
}
```

---

### Get Course by ID

**Endpoint:** `GET /api/courses/:id`  
**Access:** Public  
**Description:** Get specific course details (materials excluded)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "course": {
      "_id": "692e75dea34266cf0341fcac",
      "title": "Introduction to Web Development",
      "description": "Learn the fundamentals...",
      "instructor": {
        "_id": "692e75dda34266cf0341fca2",
        "name": "Dr. Sarah Johnson",
        "email": "sarah@lms.com"
      },
      "price": 1500,
      "uploadPayment": 5000,
      "createdAt": "2025-12-02T05:15:10.316Z"
    }
  }
}
```

---

### Upload Course

**Endpoint:** `POST /api/courses`  
**Access:** Private (Instructor only)  
**Description:** Upload a new course and receive payment

**Request Headers:**
```
Authorization: Bearer INSTRUCTOR_JWT_TOKEN
```

**Request Body:**
```json
{
  "title": "New Course Title",
  "description": "Course description here",
  "price": 1500,
  "materials": {
    "text": "Course text content",
    "audio": "https://example.com/audio.mp3",
    "video": "https://example.com/video.mp4",
    "mcq": [
      {
        "question": "What is 2+2?",
        "options": ["3", "4", "5", "6"],
        "correctAnswer": 1
      }
    ]
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Course created successfully. You received 5000 as upload payment.",
  "data": {
    "course": {
      "_id": "692e7615078bf08a73a32e49",
      "title": "New Course Title",
      "description": "Course description here",
      "instructor": "692e75dda34266cf0341fca2",
      "price": 1500,
      "materials": {...},
      "uploadPayment": 5000,
      "createdAt": "2025-12-02T05:16:05.116Z"
    },
    "uploadPayment": 5000,
    "newBalance": 10000
  }
}
```

---

### Access Course Materials

**Endpoint:** `GET /api/courses/:id/materials`  
**Access:** Private (Enrolled learner only)  
**Description:** Access course materials after purchase

**Request Headers:**
```
Authorization: Bearer LEARNER_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "course": {
      "title": "Introduction to Web Development",
      "description": "Learn the fundamentals...",
      "materials": {
        "text": "Welcome to Web Development! This course will teach you...",
        "audio": "https://example.com/audio/web-dev-intro.mp3",
        "video": "https://example.com/video/web-dev-course.mp4",
        "mcq": [
          {
            "question": "What does HTML stand for?",
            "options": ["Hyper Text Markup Language", "High Tech Modern Language"],
            "correctAnswer": 0
          }
        ]
      },
      "instructor": {
        "_id": "692e75dda34266cf0341fca2",
        "name": "Dr. Sarah Johnson",
        "email": "sarah@lms.com"
      }
    },
    "enrollment": {
      "enrolledAt": "2025-12-02T05:16:03.987Z",
      "completed": false
    }
  }
}
```

**Error Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "You must purchase this course to access materials"
}
```

---

## Transaction Endpoints

### Purchase Course

**Endpoint:** `POST /api/transactions/purchase`  
**Access:** Private (Learner only)  
**Description:** Purchase a course and create transaction

**Request Headers:**
```
Authorization: Bearer LEARNER_JWT_TOKEN
```

**Request Body:**
```json
{
  "courseId": "692e75dea34266cf0341fcac"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Purchase request created. Waiting for instructor validation.",
  "data": {
    "transaction": {
      "id": "692e7613078bf08a73a32e1c",
      "course": "Introduction to Web Development",
      "amount": 1500,
      "status": "pending",
      "createdAt": "2025-12-02T05:16:03.903Z"
    }
  }
}
```

---

### Get Pending Transactions

**Endpoint:** `GET /api/transactions/pending`  
**Access:** Private (Instructor only)  
**Description:** Get all pending transactions for instructor's courses

**Request Headers:**
```
Authorization: Bearer INSTRUCTOR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "transactions": [
      {
        "_id": "692e7613078bf08a73a32e1c",
        "learner": {
          "_id": "692e75dea34266cf0341fca8",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "course": {
          "_id": "692e75dea34266cf0341fcac",
          "title": "Introduction to Web Development",
          "price": 1500
        },
        "amount": 1500,
        "status": "pending",
        "bankDetails": {
          "fromAccount": "1234567890",
          "toAccount": "LMS_ORG_ACCOUNT"
        },
        "createdAt": "2025-12-02T05:16:03.903Z"
      }
    ]
  }
}
```

---

### Validate Transaction

**Endpoint:** `POST /api/transactions/:id/validate`  
**Access:** Private (Instructor only)  
**Description:** Validate transaction and complete payment transfer

**Request Headers:**
```
Authorization: Bearer INSTRUCTOR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Transaction validated and completed successfully",
  "data": {
    "transaction": {
      "id": "692e7613078bf08a73a32e24",
      "status": "completed",
      "amount": 1500,
      "completedAt": "2025-12-02T05:16:03.986Z"
    },
    "enrollment": {
      "id": "692e7613078bf08a73a32e37",
      "enrolledAt": "2025-12-02T05:16:03.987Z"
    },
    "balances": {
      "learnerBalance": 8500,
      "instructorBalance": 6500
    }
  }
}
```

---

### Get Transaction History

**Endpoint:** `GET /api/transactions/history`  
**Access:** Private (All roles)  
**Description:** Get transaction history based on user role

**Request Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "transactions": [
      {
        "_id": "692e7613078bf08a73a32e24",
        "learner": "692e75dea34266cf0341fca8",
        "course": {
          "_id": "692e75dea34266cf0341fcac",
          "title": "Introduction to Web Development"
        },
        "amount": 1500,
        "status": "completed",
        "bankDetails": {
          "fromAccount": "1234567890",
          "toAccount": "LMS_ORG_ACCOUNT"
        },
        "validatedBy": "692e75dda34266cf0341fca2",
        "completedAt": "2025-12-02T05:16:03.986Z",
        "createdAt": "2025-12-02T05:16:03.930Z"
      }
    ]
  }
}
```

---

## Certificate Endpoints

### Complete Course

**Endpoint:** `POST /api/certificates/complete/:enrollmentId`  
**Access:** Private (Learner only)  
**Description:** Mark course as complete and issue certificate

**Request Headers:**
```
Authorization: Bearer LEARNER_JWT_TOKEN
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Congratulations! Course completed and certificate issued.",
  "data": {
    "certificate": {
      "_id": "692e7623078bf08a73a32e58",
      "learner": {
        "_id": "692e75dea34266cf0341fca8",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "course": {
        "_id": "692e75dea34266cf0341fcac",
        "title": "Introduction to Web Development",
        "description": "Learn the fundamentals of web development..."
      },
      "enrollment": "692e7613078bf08a73a32e37",
      "certificateNumber": "CERT-1764652579445-6754",
      "issuedAt": "2025-12-02T05:16:19.446Z"
    }
  }
}
```

---

### Get All Certificates

**Endpoint:** `GET /api/certificates`  
**Access:** Private (Learner only)  
**Description:** Get all certificates earned by learner

**Request Headers:**
```
Authorization: Bearer LEARNER_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "data": {
    "certificates": [
      {
        "_id": "692e7623078bf08a73a32e58",
        "learner": "692e75dea34266cf0341fca8",
        "course": {
          "_id": "692e75dea34266cf0341fcac",
          "title": "Introduction to Web Development",
          "description": "Learn the fundamentals..."
        },
        "enrollment": "692e7613078bf08a73a32e37",
        "certificateNumber": "CERT-1764652579445-6754",
        "issuedAt": "2025-12-02T05:16:19.446Z"
      }
    ]
  }
}
```

---

### Get Certificate by ID

**Endpoint:** `GET /api/certificates/:id`  
**Access:** Private (All roles, learners can only see their own)  
**Description:** Get specific certificate details

**Request Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "certificate": {
      "_id": "692e7623078bf08a73a32e58",
      "learner": {
        "_id": "692e75dea34266cf0341fca8",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "course": {
        "_id": "692e75dea34266cf0341fcac",
        "title": "Introduction to Web Development",
        "description": "Learn the fundamentals..."
      },
      "enrollment": "692e7613078bf08a73a32e37",
      "certificateNumber": "CERT-1764652579445-6754",
      "issuedAt": "2025-12-02T05:16:19.446Z"
    }
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token provided, authorization denied"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Required role: instructor. Your role: learner"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Course not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Server error during registration",
  "error": "Error details (in development mode)"
}
```

---

## Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Transaction Flow

1. **Learner** creates purchase transaction (status: `pending`)
2. **Instructor** views pending transactions
3. **Instructor** validates transaction
4. System transfers money: Learner balance ↓, Instructor balance ↑
5. Transaction status changes to `completed`
6. Enrollment record created automatically
7. **Learner** can now access course materials
8. **Learner** completes course
9. Certificate issued automatically

---

## Testing with curl

See the `test_api.sh` script in the project root for comprehensive testing examples.

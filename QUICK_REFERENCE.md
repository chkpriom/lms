# LMS API - Quick Reference Guide

## 🚀 Quick Start Commands

```bash
# Start MongoDB (Docker)
docker start mongodb-lms

# Seed Database
npm run seed

# Start Server
npm run dev

# Run Tests
./test_api.sh
```

Server runs on: `http://localhost:5000`

---

## 👥 Demo Accounts

### Learner
- **Email**: `john@example.com`
- **Password**: `learner123`
- **Balance**: $10,000

### Instructor
- **Email**: `sarah@lms.com`
- **Password**: `instructor123`

### Organization
- **Email**: `admin@lms.com`
- **Password**: `admin123`

---

## 🔑 Key Endpoints

### Public
- `GET /api/courses` - Browse courses

### Authentication
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login

### Learner Actions
```bash
# Setup bank
POST /api/users/bank-account

# Purchase course
POST /api/transactions/purchase

# Access materials
GET /api/courses/:id/materials

# Complete & get certificate
POST /api/certificates/complete/:enrollmentId
```

### Instructor Actions
```bash
# Upload course
POST /api/courses

# View pending transactions
GET /api/transactions/pending

# Validate transaction
POST /api/transactions/:id/validate
```

### All Users
```bash
# Check balance
GET /api/users/balance

# View transaction history
GET /api/transactions/history
```

---

## 📋 Complete Demo Flow

1. **Login as Learner**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"learner123"}'
```

2. **Browse Courses**
```bash
curl http://localhost:5000/api/courses
```

3. **Purchase Course**
```bash
curl -X POST http://localhost:5000/api/transactions/purchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"courseId":"<COURSE_ID>"}'
```

4. **Login as Instructor**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah@lms.com","password":"instructor123"}'
```

5. **Validate Transaction**
```bash
curl -X POST http://localhost:5000/api/transactions/<TRANSACTION_ID>/validate \
  -H "Authorization: Bearer <INSTRUCTOR_TOKEN>"
```

6. **Access Course Materials (as Learner)**
```bash
curl http://localhost:5000/api/courses/<COURSE_ID>/materials \
  -H "Authorization: Bearer <LEARNER_TOKEN>"
```

7. **Complete Course**
```bash
curl -X POST http://localhost:5000/api/certificates/complete/<ENROLLMENT_ID> \
  -H "Authorization: Bearer <LEARNER_TOKEN>"
```

---

## 💰 Payment Tracking

| Action | Instructor | Learner | Organization |
|--------|-----------|---------|--------------|
| Course Upload | +$5,000 | - | -$5,000 |
| Course Sale | +$1,500 | -$1,500 | - |

---

## ✅ Test Results

**All 14 tests passing:**
- ✓ Registration
- ✓ Login
- ✓ Bank account setup
- ✓ Course browsing
- ✓ Course upload
- ✓ Course purchase
- ✓ Transaction validation
- ✓ Balance transfers
- ✓ Material access
- ✓ Certificate generation

---

## 📁 Important Files

- `server.js` - Main server
- `seed/seedData.js` - Database seeding
- `test_api.sh` - Testing script
- `README.md` - Full documentation
- `API_DOCUMENTATION.md` - API reference

---

## 🐛 Troubleshooting

**MongoDB not running?**
```bash
docker start mongodb-lms
```

**Need to reset database?**
```bash
npm run seed
```

**Port 5000 in use?**
```bash
# Change PORT in .env file
```

---

## 📊 Project Status

✅ **COMPLETE & READY FOR SHOWCASE**

- All requirements implemented
- All tests passing
- Full documentation created
- Ready for Q/A demonstration

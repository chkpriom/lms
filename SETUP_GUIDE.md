# LMS API - Complete Setup Guide for New Device

This guide walks you through setting up the LMS API from scratch on a brand new computer.

---

## 📋 Prerequisites

Before starting, ensure your computer has:

### 1. **Node.js & npm**
- **Version:** Node.js 18.x or higher
- **Check if installed:**
  ```bash
  node --version
  npm --version
  ```

- **Install on Ubuntu/Debian:**
  ```bash
  # Using NodeSource repository (recommended)
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

- **Install on macOS:**
  ```bash
  # Using Homebrew
  brew install node
  ```

- **Install on Windows:**
  - Download from: https://nodejs.org/
  - Run installer and follow instructions

### 2. **Docker** (for MongoDB)
- **Check if installed:**
  ```bash
  docker --version
  ```

- **Install on Ubuntu/Debian:**
  ```bash
  # Install Docker
  sudo apt-get update
  sudo apt-get install -y docker.io
  
  # Start Docker service
  sudo systemctl start docker
  sudo systemctl enable docker
  
  # Add your user to docker group (to run without sudo)
  sudo usermod -aG docker $USER
  
  # Log out and log back in for group changes to take effect
  ```

- **Install on macOS:**
  ```bash
  # Download Docker Desktop from:
  # https://www.docker.com/products/docker-desktop
  ```

- **Install on Windows:**
  - Download Docker Desktop: https://www.docker.com/products/docker-desktop
  - Install and restart computer

### 3. **Git** (optional, for version control)
```bash
# Ubuntu/Debian
sudo apt-get install git

# macOS
brew install git

# Windows - download from: https://git-scm.com/
```

---

## 🚀 Step-by-Step Setup

### Step 1: Get the Project Files

**Option A: Copy from existing device**
```bash
# Compress the project folder on old device
cd /home/priom54/Desktop
tar -czf Project2_API.tar.gz Project2_API/

# Copy Project2_API.tar.gz to new device (USB, cloud, etc.)

# On new device, extract
tar -xzf Project2_API.tar.gz
cd Project2_API
```

**Option B: Clone from Git (if you have a repository)**
```bash
git clone <your-repository-url>
cd Project2_API
```

---

### Step 2: Install Node.js Dependencies

Navigate to project folder and install all required packages:

```bash
cd Project2_API
npm install
```

**This will install:**
- express (web framework)
- mongoose (MongoDB ODM)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- dotenv (environment variables)
- cors (cross-origin requests)
- express-validator (input validation)
- nodemon (development server)

**Expected output:**
```
added 150 packages in 10s
```

---

### Step 3: Setup MongoDB Database

#### 3.1 Start MongoDB Container

```bash
# Pull and run MongoDB in Docker
docker run -d \
  --name mongodb-lms \
  -p 27017:27017 \
  --restart unless-stopped \
  mongo:latest
```

**What this does:**
- `-d` - Run in background (detached mode)
- `--name mongodb-lms` - Name the container
- `-p 27017:27017` - Map port 27017 (host:container)
- `--restart unless-stopped` - Auto-restart on system reboot
- `mongo:latest` - Use latest MongoDB image

#### 3.2 Verify MongoDB is Running

```bash
docker ps | grep mongodb-lms
```

**Expected output:**
```
<container-id>   mongo:latest   ...   Up 10 seconds   0.0.0.0:27017->27017/tcp   mongodb-lms
```

---

### Step 4: Configure Environment Variables

The `.env` file should already exist. Verify its contents:

```bash
cat .env
```

**Should contain:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lms_api
JWT_SECRET=your_jwt_secret_key_change_in_production_2024
NODE_ENV=development
ORGANIZATION_INITIAL_BALANCE=100000
INSTRUCTOR_UPLOAD_PAYMENT=5000
```

**If `.env` doesn't exist, create it:**
```bash
cat > .env << 'EOF'
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lms_api
JWT_SECRET=your_jwt_secret_key_change_in_production_2024
NODE_ENV=development
ORGANIZATION_INITIAL_BALANCE=100000
INSTRUCTOR_UPLOAD_PAYMENT=5000
EOF
```

---

### Step 5: Seed the Database

Populate the database with initial data (demo accounts and courses):

```bash
npm run seed
```

**Expected output:**
```
MongoDB Connected Successfully
Clearing existing data...
Existing data cleared.
Creating organization...
Organization created: admin@lms.com
Creating instructors...
Instructors created.
Creating sample learners...
Sample learners created.
Creating courses...
Course created: Introduction to Web Development
Course created: Advanced Python Programming
Course created: Machine Learning Fundamentals
Course created: Mobile App Development with React Native
Course created: Data Science with R

✅ Database seeded successfully!

=== Account Details ===

Organization:
  Email: admin@lms.com
  Password: admin123
  Balance: 75000

Instructors:
  1. Dr. Sarah Johnson
     Email: sarah@lms.com
     Password: instructor123
  2. Prof. Michael Chen
     Email: michael@lms.com
     Password: instructor123
  3. Dr. Emily Rodriguez
     Email: emily@lms.com
     Password: instructor123

Sample Learners:
  1. John Doe
     Email: john@example.com
     Password: learner123
     Balance: 10000
  2. Jane Smith
     Email: jane@example.com
     Password: learner123
     Balance: 15000

Total courses: 5
=====================
```

**Save these credentials!** You'll need them to test the system.

---

### Step 6: Start the Development Server

```bash
npm run dev
```

**Expected output:**
```
[nodemon] 3.1.11
[nodemon] starting `node server.js`
Server is running on port 5000
Environment: development
MongoDB Connected Successfully
```

**The server is now running!** Keep this terminal open.

---

### Step 7: Test the Setup

#### 7.1 Open Web Interface

Open your browser and go to:
```
http://localhost:5000
```

You should see the **LMS - Learning Management System** homepage.

#### 7.2 Test Login

1. Click the **"Login"** tab
2. Use a demo account:
   - **Learner:** `john@example.com` / `learner123`
   - **Instructor:** `sarah@lms.com` / `instructor123`
3. Click **"Quick Login"** button

**You should see:**
- User info at top (name, balance)
- Available courses
- All tabs working

#### 7.3 Test API Directly (Optional)

```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "learner"
  }'

# Should return: {"success":true,"message":"User registered successfully",...}
```

---

## 🎯 Quick Start Commands (Summary)

For future reference, here's the quick start sequence:

```bash
# 1. Start MongoDB (if not running)
docker start mongodb-lms

# 2. Start the server
npm run dev

# 3. Open browser
# http://localhost:5000
```

---

## 🔧 Troubleshooting

### Problem: "Cannot connect to MongoDB"

**Solution:**
```bash
# Check if MongoDB container is running
docker ps | grep mongodb-lms

# If not running, start it
docker start mongodb-lms

# If container doesn't exist, create it
docker run -d --name mongodb-lms -p 27017:27017 mongo:latest
```

---

### Problem: "Port 5000 already in use"

**Solution 1: Change port**
```bash
# Edit .env file
nano .env

# Change PORT=5000 to PORT=3000 (or any available port)

# Restart server
npm run dev

# Access at http://localhost:3000
```

**Solution 2: Kill process using port 5000**
```bash
# Find process
lsof -i :5000

# Kill it (replace <PID> with actual process ID)
kill -9 <PID>
```

---

### Problem: "npm install fails"

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

---

### Problem: "Docker command not found"

**Solution:**
```bash
# Install Docker
sudo apt-get update
sudo apt-get install docker.io

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Test
docker --version
```

---

### Problem: "Permission denied" for Docker

**Solution:**
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and log back in

# Or use sudo
sudo docker start mongodb-lms
```

---

## 📁 Project Structure

```
Project2_API/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Login/Register
│   ├── certificateController.js
│   ├── courseController.js
│   ├── transactionController.js
│   └── userController.js
├── middleware/
│   ├── auth.js              # JWT verification
│   └── roleCheck.js         # Access control
├── models/
│   ├── Certificate.js
│   ├── Course.js
│   ├── Enrollment.js
│   ├── Transaction.js
│   └── User.js
├── routes/
│   ├── auth.routes.js
│   ├── certificate.routes.js
│   ├── course.routes.js
│   ├── transaction.routes.js
│   └── user.routes.js
├── seed/
│   └── seedData.js          # Database seed script
├── public/
│   └── index.html           # Frontend UI
├── .env                     # Environment variables
├── .gitignore
├── package.json
├── server.js                # Main entry point
├── README.md
├── API_DOCUMENTATION.md
├── QUICK_REFERENCE.md
└── CODE_EXPLANATION.md      # Line-by-line code explanation
```

---

## 🔄 Stopping the Server

### Stop Development Server
```bash
# In the terminal running npm run dev
Press Ctrl + C
```

### Stop MongoDB (Optional)
```bash
# Stop container (keeps data)
docker stop mongodb-lms

# Remove container (deletes data - be careful!)
docker rm -f mongodb-lms
```

---

## 🌐 Production Deployment (Advanced)

For production deployment, you would:

1. **Change environment to production:**
   ```bash
   NODE_ENV=production
   ```

2. **Use a strong JWT secret:**
   ```bash
   JWT_SECRET=<generate-a-very-long-random-string>
   ```

3. **Use a production-grade MongoDB:**
   - MongoDB Atlas (cloud)
   - Self-hosted MongoDB server
   - Update `MONGODB_URI` in `.env`

4. **Use a process manager:**
   ```bash
   npm install -g pm2
   pm2 start server.js --name lms-api
   pm2 startup
   pm2 save
   ```

5. **Use a reverse proxy (nginx):**
   - Forward port 80/443 to your app
   - Setup SSL certificate

---

## 📚 Additional Resources

- **README.md** - Project overview and features
- **API_DOCUMENTATION.md** - Complete API reference
- **QUICK_REFERENCE.md** - Quick commands and tips
- **CODE_EXPLANATION.md** - Line-by-line code explanation
- **test_api.sh** - Automated API testing script

---

## ✅ Verification Checklist

After setup, verify:

- [ ] Node.js installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Docker installed (`docker --version`)
- [ ] Project dependencies installed (`node_modules/` exists)
- [ ] MongoDB running (`docker ps | grep mongodb-lms`)
- [ ] Database seeded (ran `npm run seed`)
- [ ] Server running (`npm run dev`)
- [ ] Web interface accessible (`http://localhost:5000`)
- [ ] Can login with demo accounts
- [ ] All tabs working (Courses, Login, Purchase, etc.)

---

## 🎓 Demo Accounts (Post-Seed)

**Organization:**
- Email: `admin@lms.com`
- Password: `admin123`

**Instructors:**
- `sarah@lms.com` / `instructor123`
- `michael@lms.com` / `instructor123`
- `emily@lms.com` / `instructor123`

**Learners:**
- `john@example.com` / `learner123`
- `jane@example.com` / `learner123`

---

## 🆘 Need Help?

If you encounter issues:

1. Check this SETUP_GUIDE.md
2. Check QUICK_REFERENCE.md for common commands
3. Check server logs in terminal
4. Check browser console (F12) for frontend errors
5. Verify all prerequisites are installed

---

**Your LMS API is now ready to showcase!** 🚀

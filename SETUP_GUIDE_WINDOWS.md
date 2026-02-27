# LMS API - Complete Setup Guide for Windows

This guide walks you through setting up the LMS API from scratch on a **Windows computer**.

---

## 📋 Prerequisites

Before starting, ensure you have these installed:

### 1. **Node.js & npm**

**Check if already installed:**
- Open **Command Prompt** (Press `Win + R`, type `cmd`, press Enter)
- Run:
  ```cmd
  node --version
  npm --version
  ```

**If not installed:**
1. Download from: **https://nodejs.org/**
2. Choose **LTS version** (e.g., 20.x.x)
3. Run the installer (`node-v20.x.x-x64.msi`)
4. Follow installation wizard (use default settings)
5. **Important:** Check "Automatically install necessary tools" if prompted
6. Restart Command Prompt after installation
7. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### 2. **Docker Desktop**

**Check if already installed:**
```cmd
docker --version
```

**If not installed:**
1. Download **Docker Desktop for Windows** from: **https://www.docker.com/products/docker-desktop**
2. Run the installer (`Docker Desktop Installer.exe`)
3. Follow installation wizard
4. **Important:** Enable WSL 2 if prompted (recommended)
5. **Restart your computer** when installation completes
6. Launch **Docker Desktop** from Start menu
7. Wait for Docker to start (whale icon in system tray should be steady)
8. Verify installation:
   ```cmd
   docker --version
   ```

### 3. **Text Editor (Optional but Recommended)**

- **Visual Studio Code**: https://code.visualstudio.com/
- **Notepad++**: https://notepad-plus-plus.org/
- Or use built-in **Notepad**

---

## 🚀 Step-by-Step Setup

### Step 1: Get the Project Files

**Copy Project Folder from USB/Cloud:**

1. Copy the entire `Project2_API` folder to your computer
2. Recommended location: `C:\Users\YourName\Desktop\Project2_API`
3. Open **Command Prompt** and navigate to the folder:
   ```cmd
   cd C:\Users\YourName\Desktop\Project2_API
   ```
   *(Replace `YourName` with your actual Windows username)*

**Or extract from ZIP:**
1. Right-click `Project2_API.zip` → **Extract All**
2. Choose destination folder
3. Navigate to folder in Command Prompt

---

### Step 2: Install Node.js Dependencies

Open **Command Prompt** in the project folder:

**Method 1: Using Command Prompt**
```cmd
cd C:\Users\YourName\Desktop\Project2_API
npm install
```

**Method 2: Using File Explorer**
1. Open `Project2_API` folder in File Explorer
2. Click in the address bar, type `cmd`, press Enter
3. Run:
   ```cmd
   npm install
   ```

**Expected output:**
```
added 150 packages in 15-30s
```

**This installs:**
- express, mongoose, bcryptjs, jsonwebtoken
- dotenv, cors, express-validator, nodemon

**If you get errors:**
- Make sure you're in the correct folder
- Try running Command Prompt as Administrator (right-click → Run as administrator)
- Check internet connection

---

### Step 3: Setup MongoDB Database

#### 3.1 Start Docker Desktop

1. Open **Docker Desktop** from Start menu
2. Wait for it to fully start (status will show "Running")
3. You should see the whale icon in system tray

#### 3.2 Create MongoDB Container

Open **Command Prompt** and run:

```cmd
docker run -d --name mongodb-lms -p 27017:27017 --restart unless-stopped mongo:latest
```

**What happens:**
- Docker downloads MongoDB image (may take 2-5 minutes on first run)
- Creates and starts MongoDB container
- MongoDB will auto-start when you restart Windows

**Expected output:**
```
Unable to find image 'mongo:latest' locally
latest: Pulling from library/mongo
...
<long container ID>
```

#### 3.3 Verify MongoDB is Running

```cmd
docker ps
```

**Expected output:**
```
CONTAINER ID   IMAGE          STATUS          PORTS                      NAMES
abc123def456   mongo:latest   Up 30 seconds   0.0.0.0:27017->27017/tcp   mongodb-lms
```

---

### Step 4: Configure Environment Variables

The `.env` file should already be in your project folder.

**Check if it exists:**
```cmd
dir .env
```

**If it exists, you're good to go!**

**If it doesn't exist, create it:**

**Method 1: Using Notepad**
1. Right-click in project folder → **New** → **Text Document**
2. Name it `.env` (remove the `.txt` extension)
   - **Important:** Make sure file extensions are visible in File Explorer:
     - View tab → Check "File name extensions"
3. Right-click `.env` → **Edit with Notepad**
4. Copy and paste this content:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lms_api
JWT_SECRET=your_jwt_secret_key_change_in_production_2024
NODE_ENV=development
ORGANIZATION_INITIAL_BALANCE=100000
INSTRUCTOR_UPLOAD_PAYMENT=5000
```

5. Save and close

**Method 2: Using Command Prompt**
```cmd
echo PORT=5000 > .env
echo MONGODB_URI=mongodb://localhost:27017/lms_api >> .env
echo JWT_SECRET=your_jwt_secret_key_change_in_production_2024 >> .env
echo NODE_ENV=development >> .env
echo ORGANIZATION_INITIAL_BALANCE=100000 >> .env
echo INSTRUCTOR_UPLOAD_PAYMENT=5000 >> .env
```

---

### Step 5: Seed the Database

Populate the database with demo data:

```cmd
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

**✏️ WRITE DOWN THESE CREDENTIALS!** You'll need them to demonstrate the system.

---

### Step 6: Start the Development Server

```cmd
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

**✅ The server is now running!** Keep this Command Prompt window open.

---

### Step 7: Test the Setup

#### 7.1 Open Web Interface

1. Open your web browser (Chrome, Edge, Firefox)
2. Go to: **http://localhost:5000**

You should see the **LMS - Learning Management System** homepage with:
- Purple gradient header
- "Your Gateway to Quality Education"
- Tabs: Courses, Login, Purchase, Instructor, Certificates, Profile

#### 7.2 Test Login

1. Click the **"Login"** tab
2. Use a demo account (Quick Login buttons):
   - **Learner:** Click "Quick Login" for `john@example.com`
   - **Instructor:** Click "Quick Login" for `sarah@lms.com`

**You should see:**
- User info bar at top showing name and balance
- Available courses in Courses tab
- All features working

#### 7.3 Test Full Workflow

**As Learner:**
1. Login as John (`john@example.com` / `learner123`)
2. See balance: $10,000
3. Go to **Courses** tab → Copy a Course ID
4. Go to **Purchase** tab → Paste Course ID → Purchase
5. See success message

**As Instructor:**
1. Logout → Login as Sarah (`sarah@lms.com` / `instructor123`)
2. Go to **Instructor** tab → View Pending Transactions
3. Copy Transaction ID → Validate it
4. See balances update!

**Back as Learner:**
1. Logout → Login as John again
2. Go to **Profile** tab → View Transaction History
3. See Enrollment ID (blue box)
4. Go to **Certificates** tab → Paste Enrollment ID
5. Mark complete → Get certificate!

---

## 🎯 Daily Quick Start (After Initial Setup)

When you start your computer on any day:

```cmd
# 1. Make sure Docker Desktop is running (check system tray)

# 2. Open Command Prompt in project folder
cd C:\Users\YourName\Desktop\Project2_API

# 3. Start the server
npm run dev

# 4. Open browser to http://localhost:5000
```

**That's it! Three simple steps every time.**

---

## 🔧 Troubleshooting

### Problem: "Cannot connect to MongoDB"

**Check Docker Desktop:**
1. Open Docker Desktop from Start menu
2. Make sure it's running (green status)
3. In Command Prompt, check container:
   ```cmd
   docker ps
   ```
4. If mongodb-lms not listed, start it:
   ```cmd
   docker start mongodb-lms
   ```

---

### Problem: "Port 5000 already in use"

**Solution 1: Change port**
1. Open `.env` file with Notepad
2. Change `PORT=5000` to `PORT=3000`
3. Save file
4. Restart server: `npm run dev`
5. Open browser to **http://localhost:3000**

**Solution 2: Find and close conflicting program**
1. Open Task Manager (Ctrl+Shift+Esc)
2. Look for processes using port 5000
3. End those processes
4. Or restart computer

---

### Problem: "npm install fails"

**Solution:**
```cmd
# Delete node_modules folder (if exists)
rmdir /s node_modules

# Delete package-lock.json (if exists)
del package-lock.json

# Clear npm cache
npm cache clean --force

# Try install again
npm install
```

**If still fails:**
- Run Command Prompt as Administrator
- Check internet connection
- Temporarily disable antivirus/firewall

---

### Problem: "Docker Desktop won't start"

**Solution:**
1. Restart Windows
2. Make sure Hyper-V is enabled:
   - Open "Turn Windows features on or off"
   - Check "Hyper-V" and "Windows Subsystem for Linux"
   - Restart if changes made
3. Update Docker Desktop to latest version
4. Reinstall Docker Desktop if necessary

---

### Problem: "Command 'npm' not found"

**Solution:**
1. Restart Command Prompt after installing Node.js
2. Or restart Windows
3. Verify installation:
   ```cmd
   where node
   where npm
   ```
4. If not found, reinstall Node.js from https://nodejs.org/

---

### Problem: "Permission denied" errors

**Solution:**
- Run Command Prompt as **Administrator**
  - Right-click Command Prompt → "Run as administrator"
- Make sure you have write permissions to the folder
- Check if antivirus is blocking npm

---

## 📁 Project Files Overview

```
Project2_API/
├── config/               ← Database configuration
├── controllers/          ← Business logic
├── middleware/           ← Authentication & security
├── models/              ← Database schemas
├── routes/              ← API endpoints
├── seed/                ← Database seeding
├── public/              ← Web interface
│   └── index.html
├── .env                 ← IMPORTANT: Environment settings
├── package.json         ← Dependencies list
├── server.js            ← Main server file
└── Documentation files
```

---

## 🔄 Stopping Everything

### Stop the Server
In the Command Prompt running the server:
```
Press Ctrl + C
Type: Y
Press Enter
```

### Stop MongoDB (Optional)
```cmd
docker stop mongodb-lms
```

**Note:** Docker Desktop will keep MongoDB running by default (which is good - it auto-starts when Windows starts)

---

## ✅ Pre-Demonstration Checklist

Before showing to your teacher:

- [ ] Docker Desktop is running (green in system tray)
- [ ] MongoDB container is running (`docker ps` shows mongodb-lms)
- [ ] Server is running (`npm run dev` executed)
- [ ] Can access http://localhost:5000 in browser
- [ ] Can login with demo accounts
- [ ] Have written down all demo credentials
- [ ] Tested full workflow (purchase → validate → certificate)
- [ ] Reviewed CODE_EXPLANATION.md files
- [ ] Browser looks good (no errors in console - press F12)

---

## 🎓 Demo Account Credentials

**Copy this for your demonstration:**

```
Organization Account:
  Email: admin@lms.com
  Password: admin123
  Balance: $75,000

Instructor Accounts:
  1. sarah@lms.com / instructor123
  2. michael@lms.com / instructor123
  3. emily@lms.com / instructor123

Learner Accounts:
  1. john@example.com / learner123 (Balance: $10,000)
  2. jane@example.com / learner123 (Balance: $15,000)
```

---

## 💡 Tips for Demonstration

1. **Open two browser windows:**
   - Window 1: Logged in as Learner (John)
   - Window 2: Logged in as Instructor (Sarah)
   - Show real-time transaction flow

2. **Have this open:**
   - API_DOCUMENTATION.md
   - CODE_EXPLANATION.md files
   - This SETUP_GUIDE_WINDOWS.md

3. **Internet not required:**
   - Everything runs locally
   - No external dependencies after setup

4. **Backup plan:**
   - If something breaks, run `npm run seed` to reset database
   - Keep Command Prompt open for logs

---

## 📚 Additional Documentation

All in the project folder:

- **README.md** - Project overview
- **API_DOCUMENTATION.md** - Complete API reference
- **QUICK_REFERENCE.md** - Quick commands
- **CODE_EXPLANATION.md** - Line-by-line explanations (Part 1)
- **CODE_EXPLANATION_PART2.md** - Controllers explained (Part 2)
- **CODE_EXPLANATION_PART3.md** - Middleware & routes (Part 3)

---

## 🎯 Common Demo Flow

1. **Show Homepage**
   - Beautiful UI
   - Browse courses

2. **Show Learner Journey**
   - Register new account
   - Setup bank account (get $10,000!)
   - Purchase course
   - View pending transaction

3. **Show Instructor Side**
   - Login as instructor
   - View pending transactions
   - Validate transaction
   - Show balance increase

4. **Show Course Access**
   - Login as learner again
   - Access course materials
   - View transaction history (show Enrollment ID)

5. **Show Certificate Generation**
   - Complete course
   - Get certificate
   - Show certificate with unique number

6. **Show Code (if asked)**
   - Open in VS Code
   - Explain using CODE_EXPLANATION.md files

---

## 🆘 Emergency Reset

If something goes completely wrong:

```cmd
# Stop server (Ctrl+C)

# Reset database
npm run seed

# Restart server
npm run dev

# Refresh browser
```

Everything will be reset to demo state!

---

## ✨ Final Notes

- **Keep Docker Desktop running** in background
- **Don't close Command Prompt** while demonstrating
- **Use Quick Login buttons** for faster demos
- **Check system tray** - Docker whale should be steady, not animated
- **Browser:** Chrome or Edge recommended (better console for debugging)

---

**Your LMS API is ready for Windows!** 🚀

**Good luck with your demonstration!** 🎓

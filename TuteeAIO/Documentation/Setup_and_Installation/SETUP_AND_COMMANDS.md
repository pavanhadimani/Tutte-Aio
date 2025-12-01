# 🚀 TuteeAIO - Setup and Commands Guide

## 📋 Table of Contents
1. [Initial Setup](#initial-setup)
2. [Email Configuration](#email-configuration)
3. [Starting Servers](#starting-servers)
4. [Development Commands](#development-commands)
5. [Database Operations](#database-operations)
6. [Troubleshooting](#troubleshooting)

---

## 🛠️ Initial Setup

### Prerequisites
- Python 3.8+ installed
- Node.js 16+ installed
- MongoDB installed and running
- Git installed

### 1. Clone and Navigate
```powershell
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"
```

### 2. Backend Setup (Django)
```powershell
# Install Python dependencies
pip install django djangorestframework mongoengine pymongo python-decouple django-cors-headers

# Apply Django migrations (for admin/sessions)
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser
```

### 3. Frontend Setup (React)
```powershell
# Navigate to frontend folder
cd frontend

# Install Node.js dependencies
npm install

# Go back to root directory
cd ..
```

### 4. MongoDB Setup
```powershell
# Start MongoDB (if not running as service)
mongod

# Check MongoDB connection
python manage.py shell -c "import mongoengine; mongoengine.connect('tutee_aio_db', host='mongodb://localhost:27017/'); print('MongoDB connected successfully!')"
```

---

## 📧 Email Configuration

### Gmail SMTP Setup
1. **Enable 2-Step Verification** in your Google Account
2. **Generate App Password**:
   - Go to: https://myaccount.google.com/
   - Security → 2-Step Verification → App passwords
   - Select "Mail" and generate password

3. **Update .env file**:
```properties
# Email configuration for real email sending
SEND_REAL_EMAILS=true
EMAIL_HOST_USER=your-gmail@gmail.com
EMAIL_HOST_PASSWORD=your-16-digit-app-password
```

### Email Testing
```powershell
# Test email sending
Invoke-RestMethod -Uri "http://localhost:8000/api/auth/verify-email/" -Method POST -ContentType "application/json" -Body '{"email": "gowrish.cse.nc@cambridge.edu.in"}'
```

---

## 🚀 Starting Servers

### Start Backend (Django) - Production Mode
```powershell
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"
python manage.py runserver 0.0.0.0:8000
```

### Start Frontend (React) - Development Mode
```powershell
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO\frontend"
npm run dev
```

### Start Both Servers (Background)
```powershell
# Terminal 1: Start Django backend
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"
python manage.py runserver 0.0.0.0:8000

# Terminal 2: Start React frontend
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO\frontend"
npm run dev
```

### Quick Start Script
```powershell
# Save this as start_servers.ps1
Write-Host "Starting TuteeAIO Servers..." -ForegroundColor Green

# Start Django backend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO'; python manage.py runserver 0.0.0.0:8000"

# Wait a moment for backend to start
Start-Sleep -Seconds 3

# Start React frontend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO\frontend'; npm run dev"

Write-Host "Servers started!" -ForegroundColor Green
Write-Host "Backend: http://localhost:8000" -ForegroundColor Yellow
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Yellow
```

---

## 🛠️ Development Commands

### Backend Commands
```powershell
# Navigate to project root
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"

# Run Django shell
python manage.py shell

# Check models and data
python manage.py shell -c "
from accounts.models import User, Student, OTP
from noc.models import NOCRequest, DepartmentApproval
print('Users:', User.objects.count())
print('Students:', Student.objects.count())
print('NOC Requests:', NOCRequest.objects.count())
"

# Create test data
python create_test_data.py

# Check database connections
python check_database.py

# Fix approval records
python fix_approvals.py
```

### Frontend Commands
```powershell
# Navigate to frontend
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO\frontend"

# Start development server
npm run dev

# Build for production
npm run build

# Install new packages
npm install package-name

# Update dependencies
npm update
```

### API Testing Commands
```powershell
# Test registration endpoint
Invoke-RestMethod -Uri "http://localhost:8000/api/auth/register/" -Method POST -ContentType "application/json" -Body '{
  "usn": "1AJ23CS175",
  "college_email": "test.nc@cambridge.edu.in",
  "password": "password123",
  "confirm_password": "password123",
  "first_name": "Test",
  "last_name": "User",
  "department_code": "CS",
  "current_year": 2
}'

# Test email verification
Invoke-RestMethod -Uri "http://localhost:8000/api/auth/verify-email/" -Method POST -ContentType "application/json" -Body '{"email": "gowrish.cse.nc@cambridge.edu.in"}'

# Test login
Invoke-RestMethod -Uri "http://localhost:8000/api/auth/login/" -Method POST -ContentType "application/json" -Body '{
  "username": "1AJ23CS175",
  "password": "password123"
}'

# Get dashboard data
Invoke-RestMethod -Uri "http://localhost:8000/api/dashboard/student/" -Headers @{"Authorization"="Token your-token-here"}
```

---

## 🗄️ Database Operations

### MongoDB Commands
```powershell
# Connect to MongoDB shell
mongo

# Use TuteeAIO database
use tutee_aio_db

# Show collections
show collections

# Find all users
db.users.find().pretty()

# Find all students
db.students.find().pretty()

# Find all NOC requests
db.noc_requests.find().pretty()

# Find OTPs for specific email
db.otps.find({"email": "gowrish.cse.nc@cambridge.edu.in"}).sort({"created_at": -1})

# Clear all OTPs
db.otps.deleteMany({})

# Count documents
db.users.count()
db.students.count()
db.noc_requests.count()
```

### Django Database Commands
```powershell
# Get latest OTP for email
python manage.py shell -c "
from accounts.models import OTP
otps = OTP.objects(email='gowrish.cse.nc@cambridge.edu.in').order_by('-created_at')
for otp in otps[:3]:
    print(f'OTP: {otp.otp_code}, Created: {otp.created_at}, Used: {otp.is_used}')
"

# Check user registration status
python manage.py shell -c "
from accounts.models import User, Student
user = User.objects(email='gowrish.cse.nc@cambridge.edu.in').first()
if user:
    print(f'User: {user.username}, Verified: {user.email_verified}')
    student = Student.objects(user_id=user.id).first()
    if student:
        print(f'Student USN: {student.usn}, Department: {student.department_code}')
else:
    print('No user found')
"

# Check NOC requests for user
python manage.py shell -c "
from accounts.models import User
from noc.models import NOCRequest
user = User.objects(email='gowrish.cse.nc@cambridge.edu.in').first()
if user:
    requests = NOCRequest.objects(student_id=user.id)
    print(f'NOC Requests: {requests.count()}')
    for req in requests:
        print(f'Request {req.id}: {req.purpose[:50]}... Status: {req.status}')
"
```

---

## 🌐 Network Access URLs

### Local Access
- **Backend:** http://localhost:8000/
- **Frontend:** http://localhost:3000/
- **Admin Panel:** http://localhost:8000/admin/

### Network Access (Other Devices)
- **Backend:** http://0.0.0.0:8000/
- **Frontend:** http://192.168.0.107:3002/ (IP may vary)
- **API Documentation:** http://localhost:8000/

### Important Endpoints
- **Registration:** http://localhost:8000/api/auth/register/
- **Email Verification:** http://localhost:8000/api/auth/verify-email/
- **Login:** http://localhost:8000/api/auth/login/
- **Student Dashboard:** http://localhost:8000/api/dashboard/student/
- **NOC Requests:** http://localhost:8000/api/noc/requests/

---

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. MongoDB Connection Issues
```powershell
# Check if MongoDB is running
Get-Process mongod

# Start MongoDB service
net start MongoDB

# Or start manually
mongod --dbpath "C:\data\db"
```

#### 2. Port Already in Use
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill process by PID
taskkill /PID 1234 /F

# Use different port
python manage.py runserver 0.0.0.0:8001
```

#### 3. Email Not Sending
```powershell
# Check email configuration
python manage.py shell -c "
from decouple import config
print('SEND_REAL_EMAILS:', config('SEND_REAL_EMAILS', default=False, cast=bool))
print('EMAIL_HOST_USER:', config('EMAIL_HOST_USER', default=''))
"

# Test with console mode
# Set SEND_REAL_EMAILS=false in .env file
```

#### 4. Frontend Build Issues
```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

#### 5. Python Import Errors
```powershell
# Install missing packages
pip install package-name

# Check installed packages
pip list

# Virtual environment (recommended)
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Error Logs Locations
- **Django Errors:** Console output
- **MongoDB Logs:** `C:\Program Files\MongoDB\Server\4.4\log\mongod.log`
- **Frontend Errors:** Browser console (F12)

---

## 📝 Quick Reference

### File Structure
```
TuteeAIO/
├── .env                    # Environment variables
├── manage.py              # Django management
├── accounts/              # User authentication
├── noc/                   # NOC request system
├── frontend/              # React frontend
├── templates/             # Django templates
└── TuteeAIO/             # Django settings
```

### Key Configuration Files
- **Backend Settings:** `TuteeAIO/settings.py`
- **Frontend Config:** `frontend/vite.config.js`
- **Environment:** `.env`
- **API URLs:** `accounts/urls.py`, `noc/urls.py`

### Default Credentials
- **Admin Panel:** Create with `python manage.py createsuperuser`
- **Test Student:** Use registration form with USN format: `1AJ23CS175`

---

## 🎯 Development Workflow

1. **Start MongoDB** (if not running as service)
2. **Start Django Backend** on port 8000
3. **Start React Frontend** on port 3000
4. **Test Email System** with verify-email endpoint
5. **Test Registration Flow** with email verification
6. **Test NOC Request Creation** and approval workflow

### Production Deployment Notes
- Set `DEBUG=False` in Django settings
- Use proper email SMTP (not console)
- Configure CORS for production domains
- Use environment variables for sensitive data
- Build React frontend for production: `npm run build`

---

*Last Updated: June 14, 2025*
*System Status: ✅ Fully Operational with Email Verification*

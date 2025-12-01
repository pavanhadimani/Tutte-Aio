# CITNC ERP - Quick Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies

```powershell
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 2: Setup MySQL Database

```sql
-- Open MySQL and create database
CREATE DATABASE citnc_erp;

-- Verify
SHOW DATABASES;
```

### Step 3: Configure Backend

```powershell
cd backend
cp .env.example .env
```

Edit `.env` file with your credentials:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/citnc_erp"
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Step 4: Setup Database Schema

```powershell
cd backend
npm run prisma:generate
npm run prisma:migrate
```

### Step 5: Start Servers

```powershell
# Terminal 1: Start Backend
cd backend
npm run dev

# Terminal 2: Start Frontend
cd frontend
npm start
```

### Step 6: Access Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Prisma Studio: `npm run prisma:studio` (optional)

## 📧 Email Configuration (Gmail)

1. Enable 2-Factor Authentication in Google Account
2. Generate App Password:
   - Go to Google Account → Security → App Passwords
   - Generate password for "Mail"
   - Copy password to `.env` as `EMAIL_PASSWORD`

## 👤 Test Users

### Register Test Users:

**Student:**
- Name: John Doe
- Email: john.nc@cambridge.edu.in
- Phone: 9876543210
- Role: STUDENT
- USN: 1CR21CS001
- Department: CSE
- Semester: SEM_5

**Library Staff:**
- Name: Library Admin
- Email: library.nc@cambridge.edu.in
- Phone: 9876543211
- Role: LIBRARY_STAFF

**HOD:**
- Name: Dr. Kumar
- Email: hod.nc@cambridge.edu.in
- Phone: 9876543212
- Role: HOD

**Accounts:**
- Name: Accounts Officer
- Email: accounts.nc@cambridge.edu.in
- Phone: 9876543213
- Role: ACCOUNTS_SECTION

**Exam Section:**
- Name: Exam Controller
- Email: exam.nc@cambridge.edu.in
- Phone: 9876543214
- Role: EXAM_SECTION

## 🧪 Testing NOC Flow

1. **Register & Login as Student**
   - Register at http://localhost:3000/register
   - Check email for OTP
   - Login at http://localhost:3000/login

2. **Create NOC Request**
   - Go to Dashboard → NOC Requests
   - Click "New Request"
   - Fill form and submit

3. **Approve as Staff**
   - Logout and register/login as Library Staff
   - Go to Approvals page
   - Approve the NOC request

4. **Repeat for all roles**
   - Login as HOD → Approve
   - Login as Accounts → Approve
   - Login as Exam Section → Approve (Final)

5. **Download Certificate**
   - Login as Student
   - View NOC request
   - Download PDF certificate

## 🔧 Troubleshooting

### Database Connection Error
```powershell
# Check MySQL is running
mysql --version

# Test connection
mysql -u root -p
```

### Port Already in Use
```powershell
# Backend (Port 5000)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Frontend (Port 3000)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Prisma Migration Issues
```powershell
cd backend
npx prisma migrate reset --force
npm run prisma:migrate
```

### Email Not Sending
- Check Gmail app password is correct
- Verify 2FA is enabled
- Check spam folder
- Try different email provider

### Tailwind CSS Not Working
```powershell
cd frontend
npm install -D tailwindcss@^3.4.3 postcss autoprefixer
```

## 📦 Production Build

### Backend
```powershell
cd backend
set NODE_ENV=production
npm start
```

### Frontend
```powershell
cd frontend
npm run build
# Deploy 'build' folder to web server
```

## 🌐 Environment Setup

### Development
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- Hot reload enabled

### Production
- Update `FRONTEND_URL` in backend `.env`
- Update `REACT_APP_API_URL` in frontend `.env`
- Use HTTPS for both
- Configure CORS properly

## 📊 Database Management

### View Data
```powershell
cd backend
npm run prisma:studio
```

### Reset Database
```powershell
cd backend
npm run prisma:migrate reset
```

### Backup Database
```powershell
mysqldump -u root -p citnc_erp > backup.sql
```

### Restore Database
```powershell
mysql -u root -p citnc_erp < backup.sql
```

## 🎯 Next Steps

1. ✅ Complete Phase 1 & 2 (Done!)
2. 🔜 Test all features thoroughly
3. 🔜 Implement Phase 3 modules:
   - Attendance Management
   - Fee Management
   - Library Management
   - Examination Module
   - etc.

## 📝 Important Notes

- **College Email Format:** Must end with `.nc@cambridge.edu.in`
- **Phone Format:** 10-digit Indian number starting with 6-9
- **USN Format:** 10 characters (e.g., 1CR21CS001)
- **OTP Validity:** 10 minutes
- **Token Validity:** 7 days

## 🆘 Getting Help

If you encounter any issues:
1. Check this guide first
2. Review error messages carefully
3. Check browser console (F12)
4. Check backend terminal logs
5. Create an issue on repository

---

**Ready to use!** 🎉

Start by registering users and testing the NOC workflow.

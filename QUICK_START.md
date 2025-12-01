# 🚀 CITNC ERP - Quick Start Instructions

## 📝 Step 1: Configure MySQL Database

Your MySQL service is running! Now you need to update the database credentials.

### Option A: Update the DATABASE_URL in backend/.env

Open `backend/.env` and update this line with your MySQL password:

```env
DATABASE_URL="mysql://root:YOUR_PASSWORD_HERE@localhost:3306/citnc_erp"
```

Common MySQL passwords to try:
- `root` (most common)
- `` (empty/no password)
- `password`
- `admin`
- Check your MySQL installation notes

### Option B: Create a New MySQL User (Recommended for Development)

If you have MySQL Workbench or phpMyAdmin, run these SQL commands:

```sql
CREATE DATABASE citnc_erp;
CREATE USER 'erp_user'@'localhost' IDENTIFIED BY 'erp_password';
GRANT ALL PRIVILEGES ON citnc_erp.* TO 'erp_user'@'localhost';
FLUSH PRIVILEGES;
```

Then update `backend/.env`:
```env
DATABASE_URL="mysql://erp_user:erp_password@localhost:3306/citnc_erp"
```

---

## 📝 Step 2: Run Database Migrations

After updating the credentials, run these commands in PowerShell:

```powershell
cd "d:\Hell Craft\CITNC-ERP\backend"
npx prisma migrate dev --name init
```

This will:
- Create the `citnc_erp` database
- Create all tables (Users, NOCRequest, NOCApproval, etc.)
- Set up relationships

---

## 📝 Step 3: (Optional) Configure Email for OTP

Update these in `backend/.env`:

### For Gmail:
1. Enable 2-factor authentication in your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Update:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
```

### For Development (Without Real Email):
Comment out email sending in `backend/utils/email.util.js` or just view OTPs in the server console.

---

## 📝 Step 4: Start the Servers

### Terminal 1 - Backend:
```powershell
cd "d:\Hell Craft\CITNC-ERP\backend"
npm run dev
```

### Terminal 2 - Frontend:
```powershell
cd "d:\Hell Craft\CITNC-ERP\frontend"
npm start
```

---

## 🎯 Step 5: Test the System

1. **Open Browser**: http://localhost:3000
2. **Register**: Create a test student account
   - Email: `test.nc@cambridge.edu.in`
   - Role: STUDENT
   - USN: `1CR21CS001`
3. **Check Console**: Copy the OTP from backend console (if email not configured)
4. **Login**: Use the OTP to login
5. **Create NOC**: Submit a test NOC request

---

## 🆘 Troubleshooting

### MySQL Connection Failed?
- Check MySQL is running: `Get-Service MySQL80`
- Verify credentials in `backend/.env`
- Try connecting via MySQL Workbench first

### Port Already in Use?
- Backend (5000): Change `PORT=5001` in `backend/.env`
- Frontend (3000): Set `PORT=3001` and run: `$env:PORT=3001; npm start`

### Prisma Migration Failed?
- Drop database: `DROP DATABASE citnc_erp;` (in MySQL)
- Delete `backend/prisma/migrations` folder
- Run migration again

### Email Not Sending?
- Development: Check backend console for OTP logs
- Production: Verify email credentials and enable "Less secure apps" (Gmail)

---

## 📱 Test Accounts to Create

After setup, create these test accounts for full testing:

1. **Student**
   - Email: `student.nc@cambridge.edu.in`
   - USN: `1CR21CS001`, Dept: CSE, Sem: 5

2. **Library Staff**
   - Email: `library.nc@cambridge.edu.in`
   - Role: LIBRARY_STAFF

3. **HOD**
   - Email: `hod.nc@cambridge.edu.in`
   - Role: HOD

4. **Accounts**
   - Email: `accounts.nc@cambridge.edu.in`
   - Role: ACCOUNTS_SECTION

5. **Exam Section**
   - Email: `exam.nc@cambridge.edu.in`
   - Role: EXAM_SECTION

---

## 🎉 You're Ready!

Once the servers are running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **API Docs**: See `API_DOCUMENTATION.md`

**Need help?** Check the detailed guides:
- `SETUP_GUIDE.md` - Comprehensive setup
- `PROJECT_SUMMARY.md` - System overview
- `API_DOCUMENTATION.md` - All endpoints

---

**Current Status:**
✅ Dependencies installed  
✅ Frontend ready  
⏳ MySQL credentials needed  
⏳ Database migration pending  
⏳ Servers not started yet  

**Next Step:** Configure MySQL credentials in `backend/.env` and run migrations!

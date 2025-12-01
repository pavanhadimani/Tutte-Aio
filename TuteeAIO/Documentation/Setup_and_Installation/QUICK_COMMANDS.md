# 🚀 TuteeAIO Quick Commands Reference

## 📦 Start Servers

### Option 1: PowerShell Script (Recommended)
```powershell
.\start_servers.ps1
```

### Option 2: Batch File
```cmd
start_servers.bat
```

### Option 3: Manual Commands
```powershell
# Terminal 1: Backend
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"
python manage.py runserver 0.0.0.0:8000

# Terminal 2: Frontend  
cd "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO\frontend"
npm run dev
```

## 🧪 Quick Tests

### Test Email System
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/auth/verify-email/" -Method POST -ContentType "application/json" -Body '{"email": "gowrish.cse.nc@cambridge.edu.in"}'
```

### Get Latest OTP
```powershell
python manage.py shell -c "from accounts.models import OTP; otp = OTP.objects(email='gowrish.cse.nc@cambridge.edu.in').order_by('-created_at').first(); print(f'OTP: {otp.otp_code}' if otp else 'No OTP found')"
```

### Check System Status
```powershell
python manage.py shell -c "
from accounts.models import User, Student
from noc.models import NOCRequest
print(f'Users: {User.objects.count()}')
print(f'Students: {Student.objects.count()}') 
print(f'NOC Requests: {NOCRequest.objects.count()}')
"
```

## 🌐 URLs

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:8000  
- **Registration:** http://localhost:3000/register
- **Login:** http://localhost:3000/login
- **API Docs:** http://localhost:8000/

## 🔧 Quick Fixes

### Reset Email Verification
```powershell
# Clear all OTPs
python manage.py shell -c "from accounts.models import OTP; OTP.drop_collection()"
```

### Restart Servers
```powershell
# Kill processes on ports
Get-Process | Where-Object {$_.ProcessName -eq "python"} | Stop-Process -Force
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force

# Start again
.\start_servers.ps1
```

### Check Ports
```powershell
netstat -ano | findstr ":8000"
netstat -ano | findstr ":3000"
```

## 📧 Email Configuration

Current settings in `.env`:
- `SEND_REAL_EMAILS=true` (sends real emails)
- `SEND_REAL_EMAILS=false` (console mode)

Email will be sent from: `gowrishhb5@gmail.com`
To college emails ending with: `.nc@cambridge.edu.in`

## 🎯 Development Workflow

1. **Start servers** → `.\start_servers.ps1`
2. **Open frontend** → http://localhost:3000
3. **Test registration** → Use email: `gowrish.cse.nc@cambridge.edu.in`
4. **Get OTP** → Check email or console/database
5. **Complete registration** → Enter OTP and form details
6. **Test NOC system** → Create/approve NOC requests

---
*Quick Reference - See SETUP_AND_COMMANDS.md for complete documentation*

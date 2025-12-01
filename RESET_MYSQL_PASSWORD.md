# 🔐 Reset MySQL Root Password on Windows

## Method 1: Using MySQL Installer (EASIEST)

1. **Open MySQL Installer**
   - Press `Windows Key` and search for "MySQL Installer"
   - Or go to: `C:\Program Files\MySQL\MySQL Installer for Windows\MySQLInstallerConsole.exe`

2. **Reconfigure MySQL Server**
   - Click on **MySQL Server 8.0**
   - Click **Reconfigure** button
   - Click **Next** through the screens
   - When you reach **Accounts and Roles**:
     - Enter a NEW password for root (e.g., `newpass123`)
     - Confirm the password
   - Click **Next** → **Execute** → **Finish**

3. **Test the new password** (see bottom of this file)

---

## Method 2: Stop MySQL and Reset Manually

### Step 1: Stop MySQL Service
```powershell
Stop-Service MySQL80
```

### Step 2: Create a password reset file
Run this in PowerShell:
```powershell
@"
ALTER USER 'root'@'localhost' IDENTIFIED BY 'newpass123';
FLUSH PRIVILEGES;
"@ | Out-File -FilePath "$env:TEMP\mysql-init.txt" -Encoding ASCII
```

### Step 3: Start MySQL with the reset file
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --init-file="$env:TEMP\mysql-init.txt" --console
```

**Leave this terminal running!** Open a NEW PowerShell window for the next steps.

### Step 4: Test the new password (in NEW terminal)
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pnewpass123 -e "SELECT 'Password Reset Successful!' as Status;"
```

### Step 5: Stop the manual MySQL process
- Go back to the first terminal
- Press `Ctrl+C` to stop it

### Step 6: Start MySQL service normally
```powershell
Start-Service MySQL80
```

### Step 7: Clean up the temp file
```powershell
Remove-Item "$env:TEMP\mysql-init.txt"
```

---

## Method 3: Using mysqladmin (If you know the OLD password)

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqladmin.exe" -u root -p password "newpass123"
```
(It will ask for the old password)

---

## 🧪 Test Your New Password

After resetting, test with:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pnewpass123 -e "SHOW DATABASES;"
```

If successful, you'll see a list of databases! ✅

---

## 🚀 After Password Reset - Continue Setup

Once your password works, tell me the new password and I'll:
1. Update `backend/.env` with the correct credentials
2. Run database migrations
3. Start both servers
4. Open your ERP system!

---

## ⚠️ Common Issues

**"Access Denied" Error:**
- Make sure you stopped the MySQL80 service first
- Check that no other MySQL processes are running: `Get-Process mysqld`
- Kill any hung processes: `Stop-Process -Name mysqld -Force`

**"Service Not Found":**
- Your service might be named differently
- Check with: `Get-Service MySQL*`
- Use the correct service name in commands

**Still Not Working?**
- Restart your computer and try Method 1 again
- Or uninstall/reinstall MySQL (backup data first!)

---

## 📝 Recommended New Password

For development, use something simple like:
- `root123`
- `newpass123`
- `dev_password`

Then update in `backend/.env`:
```env
DATABASE_URL="mysql://root:YOUR_NEW_PASSWORD@localhost:3306/citnc_erp"
```

**Which method do you want to try? I recommend Method 1 (MySQL Installer) as it's the easiest!**

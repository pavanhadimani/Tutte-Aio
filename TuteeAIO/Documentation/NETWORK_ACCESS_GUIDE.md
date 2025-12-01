# TuteeAIO Network Access Configuration Guide

## 🌐 Your Backend is Now Open to Network!

### Current Configuration:
- **Local IP Address**: `192.168.0.137`
- **Django Backend**: Running on `http://0.0.0.0:8000`
- **Access URL for other devices**: `http://192.168.0.137:8000`

### 📱 How to Access from Other Devices:

1. **From same WiFi network**:
   - Backend API: `http://192.168.0.137:8000`
   - Frontend (when running): `http://192.168.0.137:5173`

2. **Test the connection**:
   - Open browser on another device
   - Navigate to: `http://192.168.0.137:8000`
   - You should see the API overview page

### 🔥 Windows Firewall Configuration (Manual Steps):

If you cannot access from other devices, configure Windows Firewall:

1. **Open Windows Defender Firewall**:
   - Press `Win + R`, type `wf.msc`, press Enter

2. **Add Inbound Rules**:
   - Click "Inbound Rules" → "New Rule..."
   - Select "Port" → Next
   - Select "TCP" → Specific Local Ports: `8000`
   - Allow the connection → Next
   - Apply to all profiles → Next
   - Name: "TuteeAIO Django Backend" → Finish

3. **Repeat for Frontend** (if needed):
   - Same steps but use port `5173`
   - Name: "TuteeAIO React Frontend"

### 🚀 Quick Start Scripts:

Two scripts have been created for easy network access:

1. **PowerShell Script** (Recommended):
   ```powershell
   .\start_network_servers.ps1
   ```

2. **Batch Script**:
   ```cmd
   start_network_servers.bat
   ```

### 🔧 Manual Server Start Commands:

If you prefer manual control:

```bash
# Start Django Backend (network accessible)
python manage.py runserver 0.0.0.0:8000

# Start React Frontend (network accessible)
cd frontend
npm run dev -- --host 0.0.0.0
```

### 📋 API Endpoints Available on Network:

- **Main API**: `http://192.168.0.137:8000/api/`
- **Student Dashboard**: `http://192.168.0.137:8000/api/dashboard/student/`
- **Authentication**: `http://192.168.0.137:8000/api/auth/`
- **NOC Requests**: `http://192.168.0.137:8000/api/noc/`

### 🛡️ Security Note:
This configuration is for **development/testing only**. For production:
- Restrict `ALLOWED_HOSTS` in Django settings
- Set `CORS_ALLOW_ALL_ORIGINS = False`
- Configure proper firewall rules
- Use HTTPS with proper certificates

### 📱 Mobile App Configuration:
If you have a mobile app, update the base URL to:
```javascript
const API_BASE_URL = 'http://192.168.0.137:8000'
```

---
**Status**: ✅ Backend is now accessible from network devices on the same WiFi!

# 🔧 TuteeAIO Frontend API Configuration Guide

## 📍 Single Source of Truth: `/src/config/api.js`

All API configurations are now managed from a single file: `src/config/api.js`

## 🚀 Quick Configuration

### Option 1: Automatic Detection (Recommended)
The system automatically detects your current network IP and uses it for API calls.
- **Localhost access**: Uses `http://localhost:8000`
- **Network access**: Uses `http://[your-ip]:8000`

### Option 2: Manual Override
Create a `.env.local` file in the frontend directory:

```bash
# For specific IP address
VITE_API_BASE_URL=http://192.168.1.146:8000

# For localhost development
VITE_API_BASE_URL=http://localhost:8000

# For production server
VITE_API_BASE_URL=https://your-production-domain.com
```

## 🔄 How to Change API Base URL

### Method 1: Environment Variable (Preferred)
1. Create or edit `.env.local` in the frontend folder
2. Add: `VITE_API_BASE_URL=http://your-desired-url:8000`
3. Restart the development server

### Method 2: Direct Configuration
1. Edit `src/config/api.js`
2. Find the `getApiBaseUrl()` function
3. Add your URL at the top of the function:
   ```javascript
   const getApiBaseUrl = () => {
     // Force specific URL (uncomment and modify)
     // return 'http://192.168.1.146:8000';
     
     // ... rest of the function
   };
   ```

## 📂 Files Using Centralized Configuration

✅ **Updated Files:**
- `src/services/api.js` - Main API service
- `src/components/Auth/StudentRegistration.jsx` - Registration component

🔍 **To Update (if you add new components):**
- Import: `import { API_BASE_URL, getEndpointUrl } from '../config/api.js'`
- Use: `getEndpointUrl('auth', 'login')` instead of hardcoded URLs

## 🌐 Available Endpoints

The configuration includes predefined endpoints:

```javascript
// Authentication
getEndpointUrl('auth', 'login')     // /api/auth/login/
getEndpointUrl('auth', 'register')  // /api/auth/register/
getEndpointUrl('auth', 'logout')    // /api/auth/logout/

// Dashboard
getEndpointUrl('dashboard', 'student') // /api/dashboard/student/
getEndpointUrl('dashboard', 'faculty') // /api/dashboard/faculty/

// NOC
getEndpointUrl('noc', 'create')     // /api/noc/create/
getEndpointUrl('noc', 'list')       // /api/noc/requests/
```

## 🐛 Troubleshooting

### Problem: API calls not working after configuration change
**Solution:** Restart the development server (`npm run dev`)

### Problem: Auto-detection not working
**Solution:** Set manual override in `.env.local`:
```bash
VITE_API_BASE_URL=http://192.168.1.146:8000
```

### Problem: Need different URLs for development vs production
**Solution:** Use environment-specific files:
- `.env.development` - for `npm run dev`
- `.env.production` - for `npm run build`

## 📱 Mobile Access Configuration

For mobile access, ensure your `.env.local` contains:
```bash
VITE_API_BASE_URL=http://192.168.1.146:8000
```
Replace `192.168.1.146` with your current network IP.

## 🔍 Current Configuration Status

To check current configuration, open browser console. In development mode, you'll see:
```
🔧 API Configuration Loaded: {
  baseUrl: "http://192.168.1.146:8000",
  environment: "development",
  host: "192.168.1.146"
}
```

## 🎯 Best Practices

1. **Never hardcode URLs** in components
2. **Use environment variables** for different environments
3. **Import from config** when needed: `import { API_BASE_URL } from '../config/api.js'`
4. **Test configuration** after changes by checking browser console

---

Your API configuration is now centralized and easily manageable! 🎉

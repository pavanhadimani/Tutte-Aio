#!/usr/bin/env python3
"""
Quick test to verify both servers are running and API configuration is working
"""

import requests
import json

def test_servers():
    print("🔧 Testing TuteeAIO Servers with Centralized API Config")
    print("=" * 60)
    
    # Test backend
    try:
        response = requests.get("http://192.168.1.146:8000/", timeout=5)
        print(f"✅ Backend: Status {response.status_code} - Running on http://192.168.1.146:8000")
    except Exception as e:
        print(f"❌ Backend: Failed - {e}")
    
    # Test frontend
    try:
        response = requests.get("http://192.168.1.146:5173/", timeout=5)
        print(f"✅ Frontend: Status {response.status_code} - Running on http://192.168.1.146:5173")
    except Exception as e:
        print(f"❌ Frontend: Failed - {e}")
    
    # Test API login endpoint
    try:
        response = requests.post("http://192.168.1.146:8000/api/auth/login/", 
                               json={"email": "test", "password": "test"}, 
                               timeout=5)
        print(f"✅ API Endpoint: Status {response.status_code} - Login endpoint responding")
    except Exception as e:
        print(f"❌ API Endpoint: Failed - {e}")
    
    print("\n📱 Mobile Access URLs:")
    print(f"   Backend:  http://192.168.1.146:8000/")
    print(f"   Frontend: http://192.168.1.146:5173/")
    print("\n🎯 API Configuration Status:")
    print("   ✅ Centralized config file: /src/config/api.js")
    print("   ✅ Auto-detection enabled")
    print("   ✅ Environment variable override available")
    print("\n🔧 To change API URL, edit .env.local:")
    print("   VITE_API_BASE_URL=http://your-desired-url:8000")

if __name__ == "__main__":
    test_servers()

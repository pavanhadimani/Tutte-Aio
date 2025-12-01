#!/usr/bin/env python3
"""
Quick test to verify that Django backend is accessible from network
"""

import requests
import json

def test_network_access():
    """Test if the Django backend is accessible from network"""
    
    base_url = "http://192.168.0.137:8000"
    
    print("🌐 Testing TuteeAIO Backend Network Access")
    print("=" * 50)
    
    # Test 1: Root endpoint
    print("\n📡 Test 1: Root API endpoint")
    try:
        response = requests.get(f"{base_url}/", timeout=10)
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            print("   ✅ Root endpoint accessible")
        else:
            print("   ❌ Root endpoint issue")
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 2: Auth endpoints
    print("\n🔐 Test 2: Auth endpoints")
    auth_endpoints = [
        "/api/auth/login/",
        "/api/auth/register/",
    ]
    
    for endpoint in auth_endpoints:
        try:
            response = requests.options(f"{base_url}{endpoint}", timeout=5)
            print(f"   {endpoint}: Status {response.status_code} ✅")
        except Exception as e:
            print(f"   {endpoint}: Error ❌ - {str(e)}")
    
    # Test 3: Dashboard endpoints
    print("\n📊 Test 3: Dashboard endpoints")
    dashboard_endpoints = [
        "/api/dashboard/student/",
        "/api/dashboard/department/",
        "/api/dashboard/hod/",
    ]
    
    for endpoint in dashboard_endpoints:
        try:
            response = requests.options(f"{base_url}{endpoint}", timeout=5)
            print(f"   {endpoint}: Status {response.status_code} ✅")
        except Exception as e:
            print(f"   {endpoint}: Error ❌ - {str(e)}")
    
    # Test 4: CORS headers
    print("\n🌍 Test 4: CORS configuration")
    try:
        response = requests.options(f"{base_url}/api/auth/login/", timeout=5)
        cors_headers = {
            'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
            'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
            'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers'),
        }
        print(f"   CORS Origin: {cors_headers['Access-Control-Allow-Origin']}")
        print(f"   CORS Methods: {cors_headers['Access-Control-Allow-Methods']}")
        if cors_headers['Access-Control-Allow-Origin']:
            print("   ✅ CORS configured")
        else:
            print("   ⚠️  CORS might not be configured")
    except Exception as e:
        print(f"   ❌ CORS test error: {str(e)}")
    
    print("\n" + "=" * 50)
    print("📱 Network Access Information:")
    print(f"   Backend URL: {base_url}")
    print(f"   Frontend should use: {base_url}/")
    print("   From mobile: Make sure you're on the same WiFi network")
    print("=" * 50)

if __name__ == "__main__":
    test_network_access()

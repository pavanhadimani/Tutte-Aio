#!/usr/bin/env python
"""
Simple script to directly test the student dashboard API
"""
import requests
import sys

def test_api():
    """Test the student dashboard API endpoint"""    # Get auth token first
    login_data = {
        "username": "rahul.nc@cambridge.edu.in",  # Using a known student account
        "password": "test123"   # Found in create_test_data.py
    }
    
    base_url = "http://localhost:8000"
    
    try:
        # Login first to get a token
        login_response = requests.post(f"{base_url}/api/auth/login/", json=login_data)
        
        if login_response.status_code == 200:
            token = login_response.json().get('token')
            print(f"✅ Login successful, token: {token}")
        else:
            print(f"❌ Login failed: {login_response.status_code}")
            print(login_response.text)
            return
        
        # Use token to access dashboard
        headers = {
            'Authorization': f'Token {token}'
        }
        
        # Test student dashboard endpoint
        dashboard_response = requests.get(f"{base_url}/api/dashboard/student/", headers=headers)
        
        if dashboard_response.status_code == 200:
            print("✅ Successfully retrieved student dashboard data")
            print(dashboard_response.json())
        else:
            print(f"❌ Failed to retrieve student dashboard: {dashboard_response.status_code}")
            print(dashboard_response.text)
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        
if __name__ == "__main__":
    print("🔍 Testing Student Dashboard API...")
    test_api()

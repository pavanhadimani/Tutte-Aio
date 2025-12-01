#!/usr/bin/env python3
"""
Complete Network Access Test Script
Tests both Django backend and React frontend network accessibility
"""

import requests
import socket
import subprocess
import sys
from urllib.parse import urlparse

def get_local_ip():
    """Get the local IP address"""
    try:
        # Connect to a remote server to get local IP
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            local_ip = s.getsockname()[0]
        return local_ip
    except Exception as e:
        print(f"Error getting local IP: {e}")
        return "192.168.0.137"  # Fallback

def test_port_connectivity(host, port):
    """Test if a port is open and accessible"""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(5)
            result = sock.connect_ex((host, port))
            return result == 0
    except Exception as e:
        print(f"Error testing port {port}: {e}")
        return False

def test_http_endpoint(url, expected_codes=None):
    """Test HTTP endpoint accessibility"""
    if expected_codes is None:
        expected_codes = [200, 403, 404]  # 403/404 are acceptable for some endpoints
    
    try:
        response = requests.get(url, timeout=10)
        status_code = response.status_code
        
        if status_code in expected_codes:
            return True, status_code, "OK"
        else:
            return False, status_code, f"Unexpected status code: {status_code}"
            
    except requests.exceptions.RequestException as e:
        return False, None, str(e)

def main():
    print("🌐 Complete Network Access Test")
    print("=" * 50)
    
    # Get local IP
    local_ip = get_local_ip()
    print(f"📍 Local IP Address: {local_ip}")
    print()
    
    # Test ports
    print("🔌 Port Connectivity Tests:")
    django_port_open = test_port_connectivity(local_ip, 8000)
    react_port_open = test_port_connectivity(local_ip, 5173)
    
    print(f"   Django (8000): {'✅ OPEN' if django_port_open else '❌ CLOSED'}")
    print(f"   React (5173):  {'✅ OPEN' if react_port_open else '❌ CLOSED'}")
    print()
    
    # Test HTTP endpoints
    print("🌍 HTTP Endpoint Tests:")
    
    # Django backend tests
    django_base_url = f"http://{local_ip}:8000"
    endpoints_to_test = [
        (f"{django_base_url}/", "Django Root"),
        (f"{django_base_url}/api/", "API Root"),
        (f"{django_base_url}/api/dashboard/student/", "Student Dashboard API"),
    ]
    
    for url, name in endpoints_to_test:
        success, status_code, message = test_http_endpoint(url)
        status_emoji = "✅" if success else "❌"
        print(f"   {name}: {status_emoji} {status_code or 'ERROR'} - {message}")
    
    # React frontend test
    react_url = f"http://{local_ip}:5173/"
    success, status_code, message = test_http_endpoint(react_url, [200])
    status_emoji = "✅" if success else "❌"
    print(f"   React Frontend: {status_emoji} {status_code or 'ERROR'} - {message}")
    print()
    
    # Summary
    print("📱 Mobile Access Instructions:")
    print(f"   Frontend: http://{local_ip}:5173/")
    print(f"   Backend:  http://{local_ip}:8000/")
    print()
    
    if django_port_open and react_port_open:
        print("🎉 SUCCESS: Both servers are accessible on the network!")
        print("   You can now access the application from mobile devices")
        print("   on the same WiFi network using the URLs above.")
    else:
        print("⚠️  ISSUE: Some servers are not accessible.")
        print("   Please check that both servers are running and")
        print("   firewall settings allow connections on ports 8000 and 5173.")
    
    print()
    print("🔥 Firewall Configuration (if needed):")
    print("   Run as Administrator:")
    print(f"   netsh advfirewall firewall add rule name=\"Django\" dir=in action=allow protocol=TCP localport=8000")
    print(f"   netsh advfirewall firewall add rule name=\"React\" dir=in action=allow protocol=TCP localport=5173")

if __name__ == "__main__":
    main()

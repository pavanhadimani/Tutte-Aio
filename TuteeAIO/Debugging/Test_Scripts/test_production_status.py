#!/usr/bin/env python3
"""
TuteeAIO Production Server Status Checker
Tests both backend and frontend accessibility for mobile access
"""

import requests
import socket
import subprocess
import sys
import time
from datetime import datetime

def get_local_ip():
    """Get the local IP address"""
    try:
        # Get IP from ipconfig
        result = subprocess.run(['ipconfig'], capture_output=True, text=True, shell=True)
        lines = result.stdout.split('\n')
        for line in lines:
            if 'IPv4 Address' in line and '192.168.' in line:
                return line.split(':')[-1].strip()
    except:
        pass
    return "192.168.1.146"  # Fallback

def test_port_connection(host, port, timeout=5):
    """Test if a port is accessible"""
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(timeout)
        result = sock.connect_ex((host, port))
        sock.close()
        return result == 0
    except:
        return False

def test_http_endpoint(url, timeout=5):
    """Test HTTP endpoint"""
    try:
        response = requests.get(url, timeout=timeout)
        return {
            'status_code': response.status_code,
            'success': response.status_code == 200,
            'response_time': response.elapsed.total_seconds()
        }
    except requests.exceptions.RequestException as e:
        return {
            'status_code': None,
            'success': False,
            'error': str(e),
            'response_time': None
        }

def main():
    print("=" * 60)
    print("🚀 TuteeAIO Production Server Status Check")
    print("=" * 60)
    print(f"⏰ Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # Get current IP
    local_ip = get_local_ip()
    print(f"🌐 Detected Local IP: {local_ip}")
    print()
    
    # Test configurations
    tests = [
        {
            'name': 'Django Backend (Localhost)',
            'type': 'http',
            'url': 'http://localhost:8000/',
            'critical': True
        },
        {
            'name': 'Django Backend (Network)',
            'type': 'http',
            'url': f'http://{local_ip}:8000/',
            'critical': True
        },
        {
            'name': 'Django API Login Endpoint',
            'type': 'http',
            'url': f'http://{local_ip}:8000/api/auth/login/',
            'critical': True
        },
        {
            'name': 'React Frontend (Localhost)',
            'type': 'http',
            'url': 'http://localhost:5173/',
            'critical': False
        },
        {
            'name': 'React Frontend (Network)',
            'type': 'http',
            'url': f'http://{local_ip}:5173/',
            'critical': False
        },
        {
            'name': 'Backend Port 8000 (TCP)',
            'type': 'port',
            'host': local_ip,
            'port': 8000,
            'critical': True
        },
        {
            'name': 'Frontend Port 5173 (TCP)',
            'type': 'port',
            'host': local_ip,
            'port': 5173,
            'critical': False
        }
    ]
    
    results = []
    
    print("🔍 Running Tests...")
    print("-" * 60)
    
    for test in tests:
        print(f"Testing: {test['name']}")
        
        if test['type'] == 'http':
            result = test_http_endpoint(test['url'])
            success = result['success']
            details = f"Status: {result['status_code']}"
            if result.get('response_time'):
                details += f", Time: {result['response_time']:.3f}s"
            if result.get('error'):
                details += f", Error: {result['error']}"
                
        elif test['type'] == 'port':
            success = test_port_connection(test['host'], test['port'])
            details = f"Port {test['port']} {'OPEN' if success else 'CLOSED'}"
        
        status = "✅ PASS" if success else "❌ FAIL"
        critical = "🔴 CRITICAL" if test['critical'] and not success else ""
        
        print(f"  {status} {critical}")
        print(f"  {details}")
        print()
        
        results.append({
            'name': test['name'],
            'success': success,
            'critical': test['critical'],
            'details': details
        })
    
    # Summary
    print("=" * 60)
    print("📊 SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for r in results if r['success'])
    total = len(results)
    critical_failed = sum(1 for r in results if not r['success'] and r['critical'])
    
    print(f"Tests Passed: {passed}/{total}")
    print(f"Critical Failures: {critical_failed}")
    print()
    
    if critical_failed == 0:
        print("🎉 SUCCESS: All critical systems are operational!")
        print()
        print("📱 Mobile Access URLs:")
        print(f"   Backend API: http://{local_ip}:8000/")
        print(f"   Frontend App: http://{local_ip}:5173/")
        print()
        print("🔐 Test Login:")
        print("   Email: student@cambridge.edu.in")
        print("   Password: student123")
        print()
        print("✅ Your production servers are ready for mobile access!")
        
    else:
        print("⚠️  ISSUES DETECTED:")
        for result in results:
            if not result['success'] and result['critical']:
                print(f"   ❌ {result['name']}: {result['details']}")
        print()
        print("🔧 Please check the server logs and firewall settings.")
    
    return critical_failed == 0

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)

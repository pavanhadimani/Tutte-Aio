#!/usr/bin/env python
"""
Debug script for student dashboard API issues
"""
import os
import django
from datetime import datetime

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')
django.setup()

from accounts.models import User, Student, AuthToken
from noc.models import NOCRequest, DepartmentApproval

def debug_student_dashboard():
    """Debug the student dashboard API"""
    print("🔍 Debugging Student Dashboard API Issues")
    print("=" * 50)
    
    # Check for test student
    test_students = Student.objects()
    print(f"📊 Found {test_students.count()} students in database")
    
    if test_students.count() == 0:
        print("❌ No students found - this might be the issue!")
        return
    
    test_student = test_students.first()
    print(f"✅ Test student: {test_student.name} ({test_student.usn})")
    
    # Check for NOC requests
    noc_requests = NOCRequest.objects(student_id=test_student.id)
    print(f"📋 Found {noc_requests.count()} NOC requests for this student")
    
    for i, noc in enumerate(noc_requests):
        print(f"\n--- NOC Request {i+1} ---")
        print(f"ID: {noc.id}")
        print(f"Purpose: {noc.purpose}")
        print(f"Request Type: {getattr(noc, 'request_type', 'MISSING')}")
        print(f"Status: {getattr(noc, 'status', 'MISSING')}")
        print(f"Urgency: {getattr(noc, 'urgency', 'MISSING')}")
        print(f"Request Date: {getattr(noc, 'request_date', 'MISSING')}")
        print(f"Required By Date: {getattr(noc, 'required_by_date', 'MISSING')}")
        print(f"Additional Notes: {getattr(noc, 'additional_notes', 'MISSING')}")
        print(f"Return Reason: {getattr(noc, 'return_reason', 'MISSING')}")
        
        # Check approvals
        try:
            approvals = DepartmentApproval.objects(noc_request_id=noc.id)
            print(f"Approvals: {approvals.count()}")
            
            for approval in approvals:
                dept = approval.department
                print(f"  - {dept.name if dept else 'Unknown'}: {approval.status}")
                
        except Exception as e:
            print(f"❌ Error getting approvals: {e}")
    
    # Test the actual API logic    print(f"\n🧪 Testing API Logic...")
    try:
        dashboard_data = {
            "student_info": {
                "usn": test_student.usn,
                "name": test_student.name,
                "department": test_student.department_code,
                "batch_year": test_student.batch_year,
                "current_year": test_student.current_year
            },
            "noc_requests": []
        }
        
        for noc in noc_requests:
            approvals = DepartmentApproval.objects(noc_request_id=noc.id)
            
            approval_status = []
            for approval in approvals:
                dept = approval.department
                approval_status.append({
                    "department": dept.name if dept else "Unknown",
                    "status": approval.status,
                    "comments": approval.comments,
                    "updated_at": approval.updated_at
                })
            
            dashboard_data["noc_requests"].append({
                "id": str(noc.id),
                "purpose": noc.purpose,
                "request_type": getattr(noc, 'request_type', 'exam_hall_ticket'),
                "status": getattr(noc, 'status', 'pending'),
                "urgency": getattr(noc, 'urgency', 'normal'),
                "request_date": getattr(noc, 'request_date', datetime.now()),
                "required_by_date": getattr(noc, 'required_by_date', None),
                "additional_notes": getattr(noc, 'additional_notes', ''),
                "return_reason": getattr(noc, 'return_reason', ''),
                "approvals": approval_status
            })
        
        print(f"✅ Dashboard data created successfully!")
        print(f"📊 Student info: {dashboard_data['student_info']}")
        print(f"📋 NOC requests: {len(dashboard_data['noc_requests'])}")
        
    except Exception as e:
        print(f"❌ Error in API logic: {e}")
        import traceback
        traceback.print_exc()


debug_student_dashboard()

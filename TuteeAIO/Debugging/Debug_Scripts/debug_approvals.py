#!/usr/bin/env python
import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')
django.setup()

from accounts.models import User, Department, Student
from noc.models import NOCRequest, DepartmentApproval
from bson import ObjectId

def debug_noc_approvals():
    """Debug NOC approval records"""
    noc_id = "684c206b5a2bc77c444c8a9f"
    
    print(f"=== Debugging NOC Request {noc_id} ===")
    
    # Get NOC request
    noc_request = NOCRequest.objects(id=ObjectId(noc_id)).first()
    if not noc_request:
        print("NOC request not found!")
        return
    
    print(f"NOC Request found: {noc_request.purpose}")
    print(f"Student ID: {noc_request.student_id}")
    
    # Get student details
    student = noc_request.student
    if student:
        print(f"Student: {student.name} ({student.usn})")
        print(f"Student Department: {student.department_code}")
        print(f"Student Year: {student.current_year}")
        print(f"Effective HOD Department: {student.effective_hod_department}")
    
    # Get all approvals for this NOC
    approvals = DepartmentApproval.objects(noc_request_id=noc_request.id)
    print(f"\nApprovals found: {len(approvals)}")
    
    for approval in approvals:
        dept = approval.department
        print(f"Department: {dept.name} ({dept.code}), Status: {approval.status}")
    
    # Get HOD CS department
    hod_user = User.objects(username="hod_cs").first()
    if hod_user:
        hod_dept = Department.objects(user_id=hod_user.id).first()
        if hod_dept:
            print(f"\nHOD CS Department: {hod_dept.name} ({hod_dept.code})")
            
            # Check if there's an approval record for this department
            hod_approval = DepartmentApproval.objects(
                noc_request_id=noc_request.id,
                department_id=hod_dept.id
            ).first()
            
            if hod_approval:
                print(f"HOD approval record found: {hod_approval.status}")
            else:
                print("NO HOD approval record found!")
                
                # Show what approval records DO exist
                print("\nExisting approval department IDs:")
                for approval in approvals:
                    print(f"- {approval.department_id} ({approval.department.name})")
                
                print(f"\nHOD department ID: {hod_dept.id}")
    
    print("\n=== All Departments ===")
    all_depts = Department.objects.order_by('approval_order')
    for dept in all_depts:
        print(f"ID: {dept.id}, Name: {dept.name}, Code: {dept.code}, Order: {dept.approval_order}")

if __name__ == '__main__':
    print("Starting debug script...")
    try:
        debug_noc_approvals()
        print("Debug script completed.")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

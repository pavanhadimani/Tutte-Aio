#!/usr/bin/env python
import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')
django.setup()

from accounts.models import Department
from noc.models import NOCRequest, DepartmentApproval
from bson import ObjectId

def fix_noc_approvals():
    """Fix missing approval records for NOC requests"""
    print("=== Fixing NOC Approval Records ===")
    
    # Get all NOC requests
    noc_requests = NOCRequest.objects()
    print(f"Found {len(noc_requests)} NOC requests")
    
    # Get all departments with approval order
    departments = Department.objects(approval_order__gt=0).order_by('approval_order')
    print(f"Found {len(departments)} departments for approval:")
    
    for dept in departments:
        print(f"  - {dept.name} ({dept.code}) - Order: {dept.approval_order}")
    
    # Fix approvals for each NOC request
    for noc in noc_requests:
        print(f"\nProcessing NOC {noc.id}: {noc.purpose}")
        
        # Check existing approvals
        existing_approvals = DepartmentApproval.objects(noc_request_id=noc.id)
        print(f"  Existing approvals: {len(existing_approvals)}")
        
        # Get existing department IDs
        existing_dept_ids = [approval.department_id for approval in existing_approvals]
        
        # Create missing approvals
        created_count = 0
        for dept in departments:
            if dept.id not in existing_dept_ids:
                print(f"  Creating approval for {dept.name}")
                approval = DepartmentApproval(
                    noc_request_id=noc.id,
                    department_id=dept.id,
                    status='pending'
                )
                approval.save()
                created_count += 1
        
        print(f"  Created {created_count} new approval records")
    
    print("\n=== Fix Complete ===")

if __name__ == '__main__':
    print("Script starting...")
    try:
        fix_noc_approvals()
        print("Fix completed successfully!")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

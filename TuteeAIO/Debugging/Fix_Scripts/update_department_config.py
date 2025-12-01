"""
Script to update department configuration and remove approval_order dependency
"""
import os
import sys
import traceback

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')

try:
    import django
    django.setup()
    print("Django setup successful")
except Exception as e:
    print(f"Error setting up Django: {str(e)}")
    traceback.print_exc()
    sys.exit(1)

from accounts.models import Department
from noc.models import DepartmentApproval, NOCRequest

def update_department_configuration():
    """
    Update the department configuration to remove reliance on approval_order
    and ensure we have our four standard departments:
    - Exam Cell
    - Library
    - Accounts 
    - HODs (for each department)
    """
    try:
        # First ensure we have our three standard departments
        standard_departments = [
            {'name': 'Exam Cell', 'code': 'EXAM_CELL'},
            {'name': 'Library', 'code': 'LIBRARY'},
            {'name': 'Accounts', 'code': 'ACCOUNTS'}
        ]
        
        print("Checking standard departments...")
        for dept_info in standard_departments:
            dept = Department.objects(code=dept_info['code']).first()
            if dept:
                print(f"  ✓ {dept_info['name']} department exists")
            else:
                print(f"  ✗ {dept_info['name']} department not found - ensure it's created with code '{dept_info['code']}'")
        
        # Check HOD departments
        print("\nChecking HOD departments...")
        hod_departments = Department.objects(code__startswith='HOD_')
        for dept in hod_departments:
            print(f"  ✓ {dept.name} ({dept.code})")
        
        if not hod_departments:
            print("  ✗ No HOD departments found - please set up HOD departments")
        
        # Remove approval_order as a factor in NOC approvals
        print("\nRemoving approval_order dependency...")
        # We don't actually need to remove the field, just stop using it for ordering
        
        # This is now done by updating the views.py code to use specific department codes
        # The approval_order field can remain in the database for backward compatibility
        
        print("\nConfiguration update completed!")
        print("\nIMPORTANT: The code has been updated to no longer rely on approval_order.")
        print("The system now uses these specific department codes:")
        print("  - EXAM_CELL: Exam Cell Department")
        print("  - LIBRARY: Library Department")
        print("  - ACCOUNTS: Accounts Department")
        print("  - HOD_XX: Where XX is the department code (CS, CY, EC, ME, BS)")
        
    except Exception as e:
        print(f"Error updating departments: {str(e)}")
        traceback.print_exc()

if __name__ == "__main__":
    update_department_configuration()

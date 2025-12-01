"""
Script to fix department approval orders to have exactly 4 main departments
with the correct approval orders:
1. Exam Section
2. Library
3. Accounts
4. HOD (of student's department)

This script will update the approval_order values to ensure clarity.
"""
import os
import django
import sys
import traceback

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')
django.setup()

from accounts.models import Department

# 1. First, list all existing approval departments
print("Current Departments:")
departments = Department.objects(approval_order__gt=0).order_by('approval_order')
for dept in departments:
    print(f"{dept.approval_order}: {dept.name} ({dept.code})")

# 2. Set main departments to have correct approval orders
try:
    # Find and update Exam Cell
    exam_dept = Department.objects(code="EXAM_CELL").first()
    if exam_dept:
        print(f"\nUpdating {exam_dept.name} approval order to 1")
        exam_dept.approval_order = 1
        exam_dept.save()
    else:
        print("Warning: Exam Cell department not found")
    
    # Find and update Library
    library_dept = Department.objects(code="LIBRARY").first()
    if library_dept:
        print(f"Updating {library_dept.name} approval order to 2")
        library_dept.approval_order = 2
        library_dept.save()
    else:
        print("Warning: Library department not found")
    
    # Find and update Accounts
    accounts_dept = Department.objects(code="ACCOUNTS").first()
    if accounts_dept:
        print(f"Updating {accounts_dept.name} approval order to 3")
        accounts_dept.approval_order = 3
        accounts_dept.save()
    else:
        print("Warning: Accounts department not found")
    
    # All HOD departments should have order 4
    hod_depts = Department.objects(code__startswith="HOD_")
    for hod_dept in hod_depts:
        print(f"Updating {hod_dept.name} approval order to 4")
        hod_dept.approval_order = 4
        hod_dept.save()
    
    # Disable other departments from approval process by setting approval_order to 0
    other_depts = Department.objects(
        approval_order__gt=0, 
        code__nin=["EXAM_CELL", "LIBRARY", "ACCOUNTS"] + 
                [dept.code for dept in hod_depts]
    )
    for dept in other_depts:
        print(f"Disabling {dept.name} from approval process (setting order to 0)")
        dept.approval_order = 0
        dept.save()

    # 3. Verify the changes
    print("\nUpdated Departments:")
    updated_depts = Department.objects(approval_order__gt=0).order_by('approval_order')
    for dept in updated_depts:
        print(f"{dept.approval_order}: {dept.name} ({dept.code})")

except Exception as e:
    print(f"Error: {str(e)}")
    traceback.print_exc()

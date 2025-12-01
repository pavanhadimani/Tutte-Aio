"""
Management command to set up HOD accounts in MongoDB
"""
from django.core.management.base import BaseCommand
from accounts.models import User, Department

class Command(BaseCommand):
    help = 'Setup HOD departments and users in MongoDB'

    def handle(self, *args, **options):
        self.stdout.write('Setting up HOD departments in MongoDB...')
        
        # HOD departments data
        hod_departments = [
            {
                'code': 'HOD_CS',
                'name': 'Computer Science HOD',
                'approval_order': 4,
                'username': 'hod_cs',
                'email': 'hod.cs.nc@cambridge.edu.in',
                'first_name': 'CS',
                'last_name': 'HOD'
            },
            {
                'code': 'HOD_CY',
                'name': 'Cyber Security HOD',
                'approval_order': 4,
                'username': 'hod_cy',
                'email': 'hod.cy.nc@cambridge.edu.in',
                'first_name': 'CY',
                'last_name': 'HOD'
            },
            {
                'code': 'HOD_EC',
                'name': 'Electronics & Communication HOD',
                'approval_order': 4,
                'username': 'hod_ec',
                'email': 'hod.ec.nc@cambridge.edu.in',
                'first_name': 'EC',
                'last_name': 'HOD'
            },
            {
                'code': 'HOD_ME',
                'name': 'Mechanical Engineering HOD',
                'approval_order': 4,
                'username': 'hod_me',
                'email': 'hod.me.nc@cambridge.edu.in',
                'first_name': 'ME',
                'last_name': 'HOD'
            },
            {
                'code': 'HOD_BS',
                'name': 'Basic Sciences HOD',
                'approval_order': 4,
                'username': 'hod_bs',
                'email': 'hod.bs.nc@cambridge.edu.in',
                'first_name': 'BS',
                'last_name': 'HOD'
            }
        ]
        
        created_count = 0
        updated_count = 0
        
        for dept_data in hod_departments:
            # Check if user already exists
            existing_user = User.objects(username=dept_data['username']).first()
            
            if existing_user:
                self.stdout.write(f'User {dept_data["username"]} already exists. Updating...')
                user = existing_user
                updated_count += 1
            else:
                # Create new user
                user = User(
                    username=dept_data['username'],
                    email=dept_data['email'],
                    first_name=dept_data['first_name'],
                    last_name=dept_data['last_name'],
                    user_type='hod',
                    is_active=True,
                    email_verified=True
                )
                user.set_password('hod123')
                user.save()
                self.stdout.write(f'Created user: {dept_data["username"]}')
                created_count += 1
            
            # Check if department already exists
            existing_dept = Department.objects(code=dept_data['code']).first()
            
            if existing_dept:
                self.stdout.write(f'Department {dept_data["code"]} already exists. Updating...')
                existing_dept.user_id = user.id
                existing_dept.name = dept_data['name']
                existing_dept.approval_order = dept_data['approval_order']
                existing_dept.save()
            else:
                # Create new department
                department = Department(
                    user_id=user.id,
                    name=dept_data['name'],
                    code=dept_data['code'],
                    approval_order=dept_data['approval_order']
                )
                department.save()
                self.stdout.write(f'Created department: {dept_data["code"]}')
        
        # Also create other departments
        other_departments = [
            {
                'code': 'EXAM_CELL',
                'name': 'Exam Cell',
                'approval_order': 1,
                'username': 'exam_cell',
                'email': 'exam.cell.nc@cambridge.edu.in',
                'first_name': 'Exam',
                'last_name': 'Cell'
            },
            {
                'code': 'LIBRARY',
                'name': 'Library',
                'approval_order': 2,
                'username': 'library',
                'email': 'library.nc@cambridge.edu.in',
                'first_name': 'Library',
                'last_name': 'Department'
            },
            {
                'code': 'ACCOUNTS',
                'name': 'Accounts',
                'approval_order': 3,
                'username': 'accounts',
                'email': 'accounts.nc@cambridge.edu.in',
                'first_name': 'Accounts',
                'last_name': 'Department'
            }
        ]
        
        for dept_data in other_departments:
            # Check if user already exists
            existing_user = User.objects(username=dept_data['username']).first()
            
            if existing_user:
                user = existing_user
            else:
                # Create new user
                user = User(
                    username=dept_data['username'],
                    email=dept_data['email'],
                    first_name=dept_data['first_name'],
                    last_name=dept_data['last_name'],
                    user_type='department',
                    is_active=True,
                    email_verified=True
                )
                user.set_password('dept123')
                user.save()
                self.stdout.write(f'Created user: {dept_data["username"]}')
            
            # Check if department already exists
            existing_dept = Department.objects(code=dept_data['code']).first()
            
            if not existing_dept:
                # Create new department
                department = Department(
                    user_id=user.id,
                    name=dept_data['name'],
                    code=dept_data['code'],
                    approval_order=dept_data['approval_order']
                )
                department.save()
                self.stdout.write(f'Created department: {dept_data["code"]}')
        
        self.stdout.write(
            self.style.SUCCESS(
                f'Setup complete! Created {created_count} new users, updated {updated_count} existing users'
            )
        )
        self.stdout.write('Default HOD password: hod123')
        self.stdout.write('Default Department password: dept123')

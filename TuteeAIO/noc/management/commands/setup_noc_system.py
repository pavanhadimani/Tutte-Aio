"""
Management command to setup NOC system for college
"""
from django.core.management.base import BaseCommand
from accounts.models import User, Department

class Command(BaseCommand):
    help = 'Setup NOC departments and approval workflow for college'

    def handle(self, *args, **options):
        self.stdout.write('Setting up NOC system for college...')
        
        # College departments that need to approve NOCs
        departments_data = [
            {
                'name': 'Accounts Department',
                'code': 'ACCOUNTS',
                'approval_order': 1,
                'username': 'accounts_dept',
                'email': 'accounts@college.edu.in',
                'password': 'accounts123'
            },
            {
                'name': 'Academic Section',
                'code': 'ACADEMIC',
                'approval_order': 2,
                'username': 'academic_section',
                'email': 'academic@college.edu.in',
                'password': 'academic123'
            },
            {
                'name': 'Registrar Office',
                'code': 'REGISTRAR',
                'approval_order': 3,
                'username': 'registrar_office',
                'email': 'registrar@college.edu.in',
                'password': 'registrar123'
            },
            {
                'name': 'Principal Office',
                'code': 'PRINCIPAL',
                'approval_order': 4,
                'username': 'principal_office',
                'email': 'principal@college.edu.in',
                'password': 'principal123'
            }
        ]
        
        for dept_data in departments_data:
            # Check if department already exists
            existing_dept = Department.objects(code=dept_data['code']).first()
            if existing_dept:
                self.stdout.write(f'Department {dept_data["name"]} already exists')
                continue
            
            # Create user for department
            existing_user = User.objects(username=dept_data['username']).first()
            if existing_user:
                user = existing_user
                self.stdout.write(f'User {dept_data["username"]} already exists')
            else:
                user = User(
                    username=dept_data['username'],
                    email=dept_data['email'],
                    first_name=dept_data['name'],
                    user_type='department',
                    email_verified=True,
                    is_active=True
                )
                user.set_password(dept_data['password'])
                user.save()
                self.stdout.write(f'Created user: {user.username}')
            
            # Create department
            department = Department(
                user_id=user.id,
                name=dept_data['name'],
                code=dept_data['code'],
                approval_order=dept_data['approval_order']
            )
            department.save()
            self.stdout.write(f'Created department: {department.name} (Order: {department.approval_order})')
        
        self.stdout.write(self.style.SUCCESS('NOC system setup completed!'))
        self.stdout.write('')
        self.stdout.write('Department Login Credentials:')
        for dept_data in departments_data:
            self.stdout.write(f'  {dept_data["name"]}:')
            self.stdout.write(f'    Username: {dept_data["username"]}')
            self.stdout.write(f'    Password: {dept_data["password"]}')
            self.stdout.write(f'    Email: {dept_data["email"]}')
            self.stdout.write('')
        
        self.stdout.write(self.style.WARNING('Please change these default passwords after first login!'))

from django.core.management.base import BaseCommand
from accounts.models import User, Department

class Command(BaseCommand):
    help = 'Setup initial departments and HODs for NOC approval workflow'

    def handle(self, *args, **options):
        # Default departments for NOC approval workflow
        departments_data = [
            {'name': 'Exam Cell', 'code': 'EXAM', 'approval_order': 1},
            {'name': 'Library', 'code': 'LIB', 'approval_order': 2},
            {'name': 'Accounts', 'code': 'ACC', 'approval_order': 3},
            {'name': 'Head of Department', 'code': 'HOD', 'approval_order': 4},
        ]
        
        # Academic branches for HOD dashboards
        hod_branches = [
            {'name': 'Computer Science', 'code': 'CS', 'hod_code': 'HOD_CS'},
            {'name': 'Cyber Security', 'code': 'CY', 'hod_code': 'HOD_CY'},
            {'name': 'Electronics & Communication', 'code': 'EC', 'hod_code': 'HOD_EC'},
            {'name': 'Mechanical Engineering', 'code': 'ME', 'hod_code': 'HOD_ME'},
            {'name': 'Basic Sciences', 'code': 'BS', 'hod_code': 'HOD_BS'},  # For first year students
        ]

        self.stdout.write('Creating departments...')
        
        for dept_data in departments_data:
            # Create department user
            username = f"dept_{dept_data['code'].lower()}"
            email = f"{dept_data['code'].lower()}@college.edu"
            
            # Check if user already exists
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'user_type': 'department',
                    'first_name': dept_data['name'],
                    'last_name': 'Department',
                    'is_active': True
                }
            )
            
            if created:
                user.set_password('dept123')  # Default password
                user.save()
                self.stdout.write(f'Created user: {username}')
            
            # Create department profile
            department, dept_created = Department.objects.get_or_create(
                code=dept_data['code'],
                defaults={
                    'user': user,
                    'name': dept_data['name'],
                    'approval_order': dept_data['approval_order']
                }
            )
            
            if dept_created:
                self.stdout.write(
                    self.style.SUCCESS(f'Created department: {dept_data["name"]}')
                )
            else:
                self.stdout.write(f'Department already exists: {dept_data["name"]}')

        # Create HOD branches
        self.stdout.write('\nCreating HOD branches...')
        
        for branch in hod_branches:
            # Create HOD user for this branch
            username = f"hod_{branch['code'].lower()}"
            email = f"hod.{branch['code'].lower()}@college.edu"
            
            # Check if user already exists
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'user_type': 'hod',
                    'first_name': f"HOD {branch['name']}",
                    'last_name': '',
                    'is_active': True
                }
            )
            
            if created:
                user.set_password('hod123')  # Default password
                user.save()
                self.stdout.write(f'Created HOD user: {username}')
            
            # Create HOD department profile
            department, dept_created = Department.objects.get_or_create(
                code=branch['hod_code'],
                defaults={
                    'user': user,
                    'name': f"HOD - {branch['name']}",
                    'approval_order': 5,  # HODs come after regular departments
                }
            )
            
            if dept_created:
                self.stdout.write(
                    self.style.SUCCESS(f'Created HOD department: {branch["name"]}')
                )
            else:
                self.stdout.write(f'HOD department already exists: {branch["name"]}')

        self.stdout.write(
            self.style.SUCCESS('Successfully set up initial departments!')
        )
        
        self.stdout.write('\nDepartment Login Credentials:')
        self.stdout.write('Username: dept_exam, Password: dept123')
        self.stdout.write('Username: dept_lib, Password: dept123')
        self.stdout.write('Username: dept_acc, Password: dept123')
        self.stdout.write('Username: dept_hod, Password: dept123')
        
        self.stdout.write('\nHOD Login Credentials:')
        self.stdout.write('Username: hod_cs, Password: hod123')
        self.stdout.write('Username: hod_cy, Password: hod123')
        self.stdout.write('Username: hod_ec, Password: hod123')
        self.stdout.write('Username: hod_me, Password: hod123')
        self.stdout.write('Username: hod_bs, Password: hod123')

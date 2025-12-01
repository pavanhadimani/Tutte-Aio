"""
MongoDB models using MongoEngine for the accounts app
This file contains the same models as models.py but organized for cleaner imports
"""
from mongoengine import Document, EmbeddedDocument, fields
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.models import AbstractBaseUser
import re
from datetime import datetime, timedelta
import random

class User(Document):
    """User model using MongoDB"""
    USER_TYPE_CHOICES = (
        ('student', 'Student'),
        ('department', 'Department'),
        ('hod', 'HOD'),
        ('admin', 'Admin'),
    )
    
    username = fields.StringField(max_length=150, required=True, unique=True)
    email = fields.EmailField(required=True, unique=True)
    password = fields.StringField(max_length=128, required=True)
    first_name = fields.StringField(max_length=150)
    last_name = fields.StringField(max_length=150)
    user_type = fields.StringField(max_length=20, choices=USER_TYPE_CHOICES, required=True)
    email_verified = fields.BooleanField(default=False)
    is_active = fields.BooleanField(default=True)
    is_staff = fields.BooleanField(default=False)
    is_superuser = fields.BooleanField(default=False)
    date_joined = fields.DateTimeField(default=datetime.now)
    last_login = fields.DateTimeField()
    
    meta = {
        'collection': 'users',
        'indexes': ['username', 'email', 'user_type']
    }
    
    def set_password(self, raw_password):
        """Hash and set the password"""
        self.password = make_password(raw_password)
    
    def check_password(self, raw_password):
        """Check if the provided password is correct"""
        return check_password(raw_password, self.password)
    
    def __str__(self):
        return self.username
    
    @property
    def is_authenticated(self):
        return True
    
    @property
    def is_anonymous(self):
        return False

class Student(Document):
    """Student model using MongoDB"""
    DEPARTMENT_CHOICES = [
        ('CS', 'Computer Science'),
        ('CY', 'Cyber Security'),
        ('EC', 'Electronics & Communication'),
        ('ME', 'Mechanical Engineering'),
        ('BS', 'Basic Sciences'),
    ]
    
    YEAR_CHOICES = [
        (1, 'First Year'),
        (2, 'Second Year'),
        (3, 'Third Year'),
        (4, 'Fourth Year'),
    ]
    
    user_id = fields.ObjectIdField(required=True, unique=True)  # Reference to User
    usn = fields.StringField(max_length=10, required=True, unique=True)
    college_email = fields.EmailField(required=True, unique=True)
    department_code = fields.StringField(max_length=2, choices=DEPARTMENT_CHOICES, required=True)
    join_year = fields.IntField(required=True)
    current_year = fields.IntField(choices=YEAR_CHOICES, default=1)
    created_at = fields.DateTimeField(default=datetime.now)
    
    meta = {
        'collection': 'students',
        'indexes': ['usn', 'college_email', 'user_id', 'department_code', 'current_year']
    }
    
    @property
    def user(self):
        """Get the associated user"""
        return User.objects(id=self.user_id).first()
    
    @property
    def name(self):
        """Get full name from associated user"""
        user = self.user
        if user:
            return f"{user.first_name} {user.last_name}".strip()
        return ""
    
    @property
    def batch_year(self):
        """Calculate batch year based on roll number"""
        roll_no = self.usn[-3:]
        if roll_no.startswith('4'):
            return self.join_year - 1
        return self.join_year
    
    @property
    def effective_hod_department(self):
        """Return the HOD department that should approve this student's NOC"""
        if self.current_year == 1:
            return 'HOD_BS'
        return f'HOD_{self.department_code}'
    
    @staticmethod
    def validate_usn_format(usn):
        """Validate USN format: [CollegeCode][JoinYear][DeptCode][RollNo]"""
        pattern = r'^(\d[A-Z]{2})(\d{2})([A-Z]{2})(\d{3})$'
        match = re.match(pattern, usn)
        
        if not match:
            return False, "Invalid USN format"
        
        college_code, year_code, dept_code, roll_no = match.groups()
        
        try:
            year = int(year_code)
            if year < 0 or year > 99:
                return False, "Invalid year in USN"
            
            current_year = datetime.now().year
            prefix = str(current_year)[:2]
            full_year = int(f"{prefix}{year_code}")
            
            if full_year > current_year:
                return False, "USN year cannot be in the future"
                
        except ValueError:
            return False, "Invalid year format in USN"
        
        return True, {
            "college_code": college_code,
            "join_year": full_year,
            "department_code": dept_code,
            "roll_no": roll_no
        }
    
    def __str__(self):
        return self.usn

class Department(Document):
    """Department model using MongoDB"""
    user_id = fields.ObjectIdField(required=True, unique=True)  # Reference to User
    name = fields.StringField(max_length=100, required=True)
    code = fields.StringField(max_length=10, required=True, unique=True)
    approval_order = fields.IntField(default=0)
    created_at = fields.DateTimeField(default=datetime.now)
    
    meta = {
        'collection': 'departments',
        'indexes': ['code', 'user_id', 'approval_order']
    }
    
    @property
    def user(self):
        """Get the associated user"""
        return User.objects(id=self.user_id).first()
    
    def __str__(self):
        return self.name

class OTP(Document):
    """OTP model using MongoDB"""
    email = fields.EmailField(required=True)
    otp_code = fields.StringField(max_length=6, required=True)
    created_at = fields.DateTimeField(default=datetime.now)
    expires_at = fields.DateTimeField(required=True)
    is_used = fields.BooleanField(default=False)
    
    meta = {
        'collection': 'otps',
        'indexes': ['email', 'otp_code', 'expires_at']
    }
    
    @classmethod
    def generate_otp(cls, email):
        """Generate a new OTP for the given email"""
        otp_code = str(random.randint(100000, 999999))
        expires_at = datetime.now() + timedelta(minutes=10)
        
        otp = cls(
            email=email,
            otp_code=otp_code,
            expires_at=expires_at
        )
        otp.save()
        return otp
    
    def is_valid(self):
        """Check if OTP is still valid"""
        return not self.is_used and datetime.now() < self.expires_at
    
    def __str__(self):
        return f"{self.email} - {self.otp_code}"

class AuthToken(Document):
    """Custom token model for authentication"""
    key = fields.StringField(max_length=40, required=True, unique=True)
    user_id = fields.ObjectIdField(required=True)
    created = fields.DateTimeField(default=datetime.now)
    
    meta = {
        'collection': 'auth_tokens',
        'indexes': ['key', 'user_id']
    }
    
    @property
    def user(self):
        """Get the associated user"""
        return User.objects(id=self.user_id).first()
    
    @classmethod
    def generate_key(cls):
        """Generate a random token key"""
        import secrets
        return secrets.token_hex(20)
    
    @classmethod
    def create_token(cls, user):
        """Create a new token for a user"""
        # Delete existing tokens for this user
        cls.objects(user_id=user.id).delete()
        
        # Create new token
        token = cls(
            key=cls.generate_key(),
            user_id=user.id
        )
        token.save()
        return token
    
    def __str__(self):
        return self.key
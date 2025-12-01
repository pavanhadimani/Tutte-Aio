"""
Serializers for MongoDB models using MongoEngine
"""
from rest_framework import serializers
from rest_framework_mongoengine import serializers as me_serializers
from .models import User, Student, Department, OTP, AuthToken
from datetime import datetime, timedelta
import random
from django.core.mail import send_mail
from django.conf import settings

class UserSerializer(me_serializers.DocumentSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'user_type']
        read_only_fields = ['user_type']

class StudentSerializer(me_serializers.DocumentSerializer):
    class Meta:
        model = Student
        fields = ['usn', 'college_email', 'department_code', 'join_year', 'current_year']
        read_only_fields = ['join_year']

class PreRegistrationEmailSerializer(serializers.Serializer):
    """Serializer for pre-registration email verification"""
    email = serializers.EmailField()
    
    def validate_email(self, value):
        """Ensure the email is a valid college email ending with .nc@cambridge.edu.in"""
        if not value.endswith('.nc@cambridge.edu.in'):
            raise serializers.ValidationError("Email must end with .nc@cambridge.edu.in")
        
        # Check if email already used by a verified user
        if User.objects(email=value, email_verified=True).first():
            raise serializers.ValidationError("This email is already registered and verified.")
            
        return value
    
    def create(self, validated_data):
        email = validated_data['email']
        
        # Create OTP object using the model method
        otp = OTP.generate_otp(email)
        
        # Send OTP email
        try:
            send_mail(
                subject='Email Verification OTP - Cambridge Institute',
                message=f'Your verification OTP is: {otp.otp_code}. This OTP will expire in 10 minutes. Please use this OTP to verify your email for registration.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception as e:
            # If email sending fails, delete the OTP and raise error
            otp.delete()
            raise serializers.ValidationError("Failed to send OTP email. Please try again.")
        
        return otp

class EmailVerificationSerializer(serializers.Serializer):
    """Serializer for verifying email OTP during registration"""
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    
    def validate(self, data):
        email = data.get('email')
        otp = data.get('otp')
        
        # Check if OTP is valid and not expired
        otp_obj = OTP.objects(
            email=email,
            otp_code=otp,
            is_used=False,
            expires_at__gt=datetime.now()
        ).first()
        
        if not otp_obj:
            raise serializers.ValidationError("Invalid OTP or OTP has expired.")
        
        return data

class StudentRegistrationSerializer(serializers.Serializer):
    usn = serializers.CharField(max_length=10)
    college_email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    confirm_password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    department_code = serializers.ChoiceField(choices=Student.DEPARTMENT_CHOICES)
    current_year = serializers.ChoiceField(choices=Student.YEAR_CHOICES)
    otp = serializers.CharField(max_length=6, write_only=True)  # OTP verification during registration
    
    def validate_college_email(self, value):
        """Ensure the email is a valid college email ending with .nc@cambridge.edu.in"""
        if not value.endswith('.nc@cambridge.edu.in'):
            raise serializers.ValidationError("Email must end with .nc@cambridge.edu.in")
        
        # Check if email already used by a verified user
        if User.objects(email=value, email_verified=True).first():
            raise serializers.ValidationError("This email is already registered and verified.")
            
        return value
    
    def validate_usn(self, value):
        """Validate the USN format"""
        # Check if USN already used by a verified user
        existing_student = Student.objects(usn=value).first()
        if existing_student and existing_student.user and existing_student.user.email_verified:
            raise serializers.ValidationError("This USN is already registered.")
        
        # Validate USN format
        is_valid, result = Student.validate_usn_format(value)
        if not is_valid:
            raise serializers.ValidationError(result)
            
        return value
    
    def validate(self, data):
        """Check that passwords match and OTP is valid"""
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        
        # Verify OTP is valid for this email
        email = data.get('college_email')
        otp = data.get('otp')
        
        otp_obj = OTP.objects(
            email=email,
            otp_code=otp,
            is_used=False,
            expires_at__gt=datetime.now()
        ).first()
        
        if not otp_obj:
            raise serializers.ValidationError({"otp": "Invalid OTP or OTP has expired."})
            
        return data
    
    def create(self, validated_data):
        """Create a new user and student profile"""
        # Remove confirm_password and otp fields
        validated_data.pop('confirm_password')
        otp_code = validated_data.pop('otp')
        usn = validated_data.pop('usn')
        college_email = validated_data.pop('college_email')
        department_code = validated_data.pop('department_code')
        current_year = validated_data.pop('current_year')
        
        # Mark OTP as used
        otp_obj = OTP.objects(
            email=college_email,
            otp_code=otp_code,
            is_used=False
        ).first()
        if otp_obj:
            otp_obj.is_used = True
            otp_obj.save()
        
        # Delete any existing unverified user with this email
        existing_user = User.objects(email=college_email, email_verified=False).first()
        if existing_user:
            # Also delete associated student record
            existing_student = Student.objects(user_id=existing_user.id).first()
            if existing_student:
                existing_student.delete()
            existing_user.delete()
        
        # Get USN details for join_year
        _, usn_details = Student.validate_usn_format(usn)
        
        # Create user first
        user = User(
            username=usn,
            email=college_email,
            user_type='student',
            email_verified=True,  # Email is verified during registration
            **validated_data
        )
        user.set_password(validated_data['password'])
        user.save()
        
        # Create student profile
        student = Student(
            user_id=user.id,
            usn=usn,
            college_email=college_email,
            department_code=department_code,
            join_year=usn_details['join_year'],
            current_year=current_year
        )
        student.save()
        
        return student
    
    def to_representation(self, instance):
        """Custom representation for response"""
        if instance:
            user = instance.user
            return {
                'id': str(instance.id),
                'usn': instance.usn,
                'college_email': instance.college_email,
                'first_name': user.first_name if user else '',
                'last_name': user.last_name if user else '',
                'department_code': instance.department_code,
                'current_year': instance.current_year,
                'join_year': instance.join_year
            }
        return {}

class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    def validate(self, data):
        username = data.get('username')
        password = data.get('password')
        
        if username and password:
            # Try to find user
            user = User.objects(username=username).first()
            
            if user and user.check_password(password):
                if not user.is_active:
                    raise serializers.ValidationError('User account is disabled.')
                
                # Check email verification for students
                if user.user_type == 'student' and not user.email_verified:
                    raise serializers.ValidationError('Please verify your email before logging in.')
                
                data['user'] = user
                return data
            else:
                raise serializers.ValidationError('Unable to login with provided credentials.')
        else:
            raise serializers.ValidationError('Must include username and password.')

class OTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    
    def validate_email(self, value):
        # Check if user exists with this email
        if not User.objects(email=value).first():
            raise serializers.ValidationError("No user found with this email address.")
        return value
    
    def create(self, validated_data):
        email = validated_data['email']
        
        # Create OTP object using the model method
        otp = OTP.generate_otp(email)
        
        # Send OTP email
        try:
            send_mail(
                subject='Email Verification OTP',
                message=f'Your verification OTP is: {otp.otp_code}. This OTP will expire in 10 minutes.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception as e:
            # If email sending fails, delete the OTP and raise error
            otp.delete()
            raise serializers.ValidationError("Failed to send OTP email. Please try again.")
        
        return otp

class ForgotPasswordSerializer(serializers.Serializer):
    """Serializer for forgot password - send reset OTP"""
    email = serializers.EmailField()
    
    def validate_email(self, value):
        """Ensure the email belongs to a registered user"""
        if not value.endswith('.nc@cambridge.edu.in'):
            raise serializers.ValidationError("Email must end with .nc@cambridge.edu.in")
        
        # Check if user exists with this email
        user = User.objects(email=value, email_verified=True).first()
        if not user:
            raise serializers.ValidationError("No registered account found with this email address.")
            
        return value
    
    def create(self, validated_data):
        email = validated_data['email']
        
        # Create OTP object for password reset
        otp = OTP.generate_otp(email)
        
        # Send password reset OTP email
        try:
            send_mail(
                subject='Password Reset OTP - Cambridge Institute',
                message=f'Your password reset OTP is: {otp.otp_code}. This OTP will expire in 10 minutes. Use this OTP to reset your password.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception as e:
            # If email sending fails, delete the OTP and raise error
            otp.delete()
            raise serializers.ValidationError("Failed to send password reset email. Please try again.")
        
        return otp

class ResetPasswordSerializer(serializers.Serializer):
    """Serializer for resetting password with OTP"""
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    confirm_password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    def validate(self, data):
        email = data.get('email')
        otp = data.get('otp')
        new_password = data.get('new_password')
        confirm_password = data.get('confirm_password')
        
        # Check if passwords match
        if new_password != confirm_password:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        
        # Validate password length
        if len(new_password) < 6:
            raise serializers.ValidationError({"new_password": "Password must be at least 6 characters long."})
        
        # Check if OTP is valid and not expired
        otp_obj = OTP.objects(
            email=email,
            otp_code=otp,
            is_used=False,
            expires_at__gt=datetime.now()
        ).first()
        
        if not otp_obj:
            raise serializers.ValidationError({"otp": "Invalid OTP or OTP has expired."})
        
        # Check if user exists
        user = User.objects(email=email, email_verified=True).first()
        if not user:
            raise serializers.ValidationError({"email": "No registered account found with this email address."})
        
        data['user'] = user
        data['otp_obj'] = otp_obj
        return data
    
    def save(self):
        user = self.validated_data['user']
        otp_obj = self.validated_data['otp_obj']
        new_password = self.validated_data['new_password']
        
        # Update user password
        user.set_password(new_password)
        user.save()
        
        # Mark OTP as used
        otp_obj.is_used = True
        otp_obj.save()
        
        return user

class DepartmentSerializer(me_serializers.DocumentSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'code', 'approval_order']

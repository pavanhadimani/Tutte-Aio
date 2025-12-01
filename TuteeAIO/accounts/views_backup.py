"""
Views for MongoDB models using MongoEngine
"""
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import User, Student, Department, OTP, AuthToken
from .serializers import (
    UserSerializer, LoginSerializer, OTPSerializer,
    StudentRegistrationSerializer, VerifyOTPSerializer,
    PreRegistrationEmailSerializer, EmailVerificationSerializer,
    ForgotPasswordSerializer, ResetPasswordSerializer
)
from datetime import datetime
from bson import ObjectId

class RegisterStudentView(generics.CreateAPIView):
    """Register a new student user"""
    serializer_class = StudentRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        print(f"Registration data received: {request.data}")
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(f"Validation errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response({"message": "Registration successful"}, status=status.HTTP_201_CREATED, headers=headers)

class PreRegistrationEmailView(generics.CreateAPIView):
    """Send OTP to email for verification before registration"""
    serializer_class = PreRegistrationEmailSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        print(f"PreRegistrationEmailView - Request data: {request.data}")
        print(f"PreRegistrationEmailView - Request headers: {dict(request.headers)}")
        
        email = request.data.get('email', '')
        
        # Check if email is already registered and verified before validation
        if email and User.objects(email=email, email_verified=True).first():
            return Response({
                "message": "This email is already registered. Please login instead.",
                "already_registered": True,
                "email": email
            }, status=status.HTTP_200_OK)
        
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(f"PreRegistrationEmailView - Validation errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        self.perform_create(serializer)
        return Response({
            "message": "OTP sent successfully",
            "email": serializer.validated_data['email']
        }, status=status.HTTP_201_CREATED)

class EmailVerificationView(APIView):
    """Verify email OTP before registration"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = EmailVerificationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        otp = serializer.validated_data['otp']
        
        try:
            otp_obj = OTP.objects(
                email=email,
                otp_code=otp,
                is_used=False,
                expires_at__gt=datetime.now()
            ).first()
            
            if not otp_obj:
                return Response({"error": "Invalid OTP or OTP has expired."}, status=status.HTTP_400_BAD_REQUEST)
            
            # Mark OTP as used
            otp_obj.is_used = True
            otp_obj.save()
            
            return Response({
                "message": "Email verified successfully. You can now proceed with registration.",
                "email": email,
                "verified": True
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GenerateOTPView(generics.CreateAPIView):
    """Generate and send OTP for email verification"""
    serializer_class = OTPSerializer
    permission_classes = [permissions.AllowAny]

class VerifyOTPView(APIView):
    """Verify OTP for email verification"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        otp = serializer.validated_data['otp']
        
        try:
            otp_obj = OTP.objects(
                email=email,
                otp_code=otp,
                is_used=False,
                expires_at__gt=datetime.now()
            ).first()
            
            if not otp_obj:
                return Response({"error": "Invalid OTP or OTP has expired."}, status=status.HTTP_400_BAD_REQUEST)
            
            # Mark OTP as used
            otp_obj.is_used = True
            otp_obj.save()
            
            # Find and update the user
            user = User.objects(email=email).first()
            if user:
                user.email_verified = True
                user.save()
                return Response({"message": "Email verified successfully."}, status=status.HTTP_200_OK)
            else:
                return Response({"message": "Email verification successful. You can now complete registration."}, status=status.HTTP_200_OK)
                
        except Exception as e:
            return Response({"error": "Invalid OTP or OTP has expired."}, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    """Login for users"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user = serializer.validated_data['user']
        
        # Update last login
        user.last_login = datetime.now()
        user.save()
        
        # Get or create token
        token = AuthToken.create_token(user)
        
        # Response based on user type
        if user.user_type == 'student':
            try:
                student = Student.objects(user_id=user.id).first()
                if not student:
                    return Response({"error": "Student profile not found"}, status=status.HTTP_400_BAD_REQUEST)
                
                response_data = {
                    "token": token.key,
                    "user_type": user.user_type,
                    "user_id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "usn": student.usn,
                    "department_code": student.department_code,
                    "current_year": student.current_year,
                }
                return Response(response_data, status=status.HTTP_200_OK)
            except Exception as e:
                return Response({"error": "Student profile not found"}, status=status.HTTP_400_BAD_REQUEST)
        
        elif user.user_type == 'department':
            try:
                department = Department.objects(user_id=user.id).first()
                if not department:
                    return Response({"error": "Department profile not found"}, status=status.HTTP_400_BAD_REQUEST)
                
                response_data = {
                    "token": token.key,
                    "user_type": user.user_type,
                    "user_id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "department": department.name,
                    "department_code": department.code,
                }
                return Response(response_data, status=status.HTTP_200_OK)
            except Exception as e:
                return Response({"error": "Department profile not found"}, status=status.HTTP_400_BAD_REQUEST)
        
        elif user.user_type == 'hod':
            try:
                department = Department.objects(user_id=user.id).first()
                if not department:
                    return Response({"error": "HOD department profile not found"}, status=status.HTTP_400_BAD_REQUEST)
                
                # Extract branch from department code (e.g., HOD_CS -> CS)
                branch_code = department.code.replace('HOD_', '') if department.code.startswith('HOD_') else department.code
                response_data = {
                    "token": token.key,
                    "user_type": user.user_type,
                    "user_id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "department": department.name,
                    "department_code": department.code,
                    "branch_code": branch_code,
                }
                return Response(response_data, status=status.HTTP_200_OK)
            except Exception as e:
                return Response({"error": "HOD department profile not found"}, status=status.HTTP_400_BAD_REQUEST)
        
        else:
            # Admin or other user types
            response_data = {
                "token": token.key,
                "user_type": user.user_type,
                "user_id": str(user.id),
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
            }
            return Response(response_data, status=status.HTTP_200_OK)

class LogoutView(APIView):
    """Logout and invalidate token"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            # Get token from header
            auth_header = request.META.get('HTTP_AUTHORIZATION', '')
            if auth_header.startswith('Token '):
                token_key = auth_header.split(' ')[1]
                token = AuthToken.objects(key=token_key).first()
                if token:
                    token.delete()
            return Response({"message": "Logout successful"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UserProfileView(APIView):
    """Get user profile information"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        # For now, we'll use the token to find the user
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if auth_header.startswith('Token '):
            token_key = auth_header.split(' ')[1]
            token = AuthToken.objects(key=token_key).first()
            if token:
                user = token.user
                if user:
                    serializer = UserSerializer(user)
                    return Response(serializer.data)
        
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

class ForgotPasswordView(generics.CreateAPIView):
    """Send password reset OTP to user's email"""
    serializer_class = ForgotPasswordSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        self.perform_create(serializer)
        return Response({
            "message": "Password reset OTP sent successfully",
            "email": serializer.validated_data['email']
        }, status=status.HTTP_201_CREATED)

class ResetPasswordView(APIView):
    """Reset password using OTP"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        print(f"ResetPasswordView - Request data: {request.data}")
        print(f"ResetPasswordView - Request headers: {dict(request.headers)}")
        
        serializer = ResetPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            print(f"ResetPasswordView - Validation errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = serializer.save()
            return Response({
                "message": "Password reset successfully. You can now log in with your new password.",
                "username": user.username
            }, status=status.HTTP_200_OK)
        except Exception as e:
            print(f"ResetPasswordView - Exception: {str(e)}")
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

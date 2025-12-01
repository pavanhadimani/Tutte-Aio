from django.urls import path
from . import views

urlpatterns = [
    path('verify-email/', views.PreRegistrationEmailView.as_view(), name='verify_email'),
    path('verify-email-otp/', views.EmailVerificationView.as_view(), name='verify_email_otp'),
    path('register/', views.RegisterStudentView.as_view(), name='register_student'),
    path('generate-otp/', views.GenerateOTPView.as_view(), name='generate_otp'),
    path('verify-otp/', views.VerifyOTPView.as_view(), name='verify_otp'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('profile/', views.UserProfileView.as_view(), name='user_profile'),
    path('forgot-password/', views.ForgotPasswordView.as_view(), name='forgot_password'),
    path('reset-password/', views.ResetPasswordView.as_view(), name='reset_password'),
]

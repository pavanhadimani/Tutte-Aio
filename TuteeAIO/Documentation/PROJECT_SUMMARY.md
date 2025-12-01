# 🎓 TuteeAIO - Student NOC Request System

## 📋 Project Overview

TuteeAIO is a comprehensive **No Objection Certificate (NOC) request system** designed for educational institutions. The system streamlines the process of NOC requests by students and approval workflows by departments.

## 🏗️ System Architecture

### Backend (Django REST Framework)
- **Framework**: Django 5.1.1 with Django REST Framework
- **Database**: SQLite (with MongoDB integration via PyMongo)
- **Authentication**: Token-based authentication
- **APIs**: RESTful APIs for all operations

### Frontend (React - Optional)
- **Framework**: React 18+ with modern hooks
- **Styling**: Material-UI or Tailwind CSS
- **State Management**: React Query for server state
- **Build Tool**: Vite for fast development

### Database Design
- **Primary**: SQLite for Django models (Users, Students, Departments)
- **Secondary**: MongoDB for NOC request data and analytics
- **Sync**: Both databases are kept synchronized

## 👥 User Types & Permissions

### 🎓 Students
- Register with USN validation
- Verify email via OTP
- Create NOC requests with document uploads
- Track request status in real-time
- View approval history and comments

### 🏢 Departments
Four departments in approval sequence:
1. **Exam Cell** (approval_order: 1)
2. **Library** (approval_order: 2)
3. **Accounts** (approval_order: 3)
4. **HOD** (approval_order: 4)

Each department can:
- View pending requests assigned to them
- Approve requests with comments
- Reject requests with mandatory reasons
- View their approval history

### 👑 Administrators
- Access to all requests and data
- User management capabilities
- System configuration
- Analytics and reporting

## 🔄 Workflow Process

### 1. Student Registration
```
1. Student enters USN (e.g., 1AJ23CS175)
2. System validates USN format: [CollegeCode][JoinYear][DeptCode][RollNo]
3. Student provides college email
4. OTP sent to email for verification
5. Account activated after OTP verification
```

### 2. NOC Request Creation
```
1. Authenticated student creates NOC request
2. Provides purpose and optional documents
3. System auto-creates approval entries for all 4 departments
4. Request status: "pending" → "in_progress" → "approved"/"rejected"
```

### 3. Department Approval Flow
```
1. Exam Cell reviews and approves/rejects
2. If approved, goes to Library
3. If approved, goes to Accounts
4. If approved, goes to HOD
5. Final approval = NOC approved
6. Any rejection = Entire request rejected
```

## 🛠️ Technical Implementation

### USN Validation Logic
```python
# USN Format: [CollegeCode][JoinYear][DeptCode][RollNo]
# Example: 1AJ23CS175
# - College: 1AJ
# - Year: 23 (2023)
# - Department: CS
# - Roll: 175

# Special Case: Lateral Entry Students
# Roll numbers starting with 4 (e.g., 402) → assigned to previous batch year
```

### Database Models

#### User Model (Custom)
```python
class User(AbstractUser):
    user_type = models.CharField(choices=['student', 'department', 'admin'])
    email_verified = models.BooleanField(default=False)
```

#### Student Model
```python
class Student(models.Model):
    user = models.OneToOneField(User)
    usn = models.CharField(max_length=10, unique=True)
    college_email = models.EmailField(unique=True)
    department_code = models.CharField(max_length=2)
    join_year = models.IntegerField()
```

#### NOC Request Model
```python
class NOCRequest(models.Model):
    student = models.ForeignKey(Student)
    purpose = models.TextField()
    extra_documents = models.TextField(blank=True)
    document_upload = models.FileField(blank=True)
    status = models.CharField(choices=['pending', 'in_progress', 'approved', 'rejected'])
```

#### Department Approval Model
```python
class DepartmentApproval(models.Model):
    noc_request = models.ForeignKey(NOCRequest)
    department = models.ForeignKey(Department)
    status = models.CharField(choices=['pending', 'approved', 'rejected'])
    comments = models.TextField(blank=True)
    updated_by = models.ForeignKey(User)
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register/` - Student registration
- `POST /api/auth/generate-otp/` - Generate email OTP
- `POST /api/auth/verify-otp/` - Verify email OTP
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout

### NOC Management
- `GET/POST /api/noc/api/requests/` - List/Create NOC requests
- `GET /api/noc/api/requests/{id}/` - NOC request details
- `POST /api/noc/api/requests/{id}/approve/` - Approve request
- `POST /api/noc/api/requests/{id}/reject/` - Reject request

### Dashboards
- `GET /api/dashboard/student/` - Student dashboard
- `GET /api/dashboard/department/` - Department dashboard

### System
- `GET /api/noc/departments/` - List all departments
- `GET /` - API overview and documentation

## 🚀 Setup & Installation

### 1. Backend Setup
```bash
# Navigate to project directory
cd TuteeAIO

# Install dependencies
pip install django djangorestframework pymongo django-cors-headers

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Setup departments
python manage.py setup_departments

# Start server
python manage.py runserver
```

### 2. Create Sample Data
```bash
# Create department users
python manage.py shell

from accounts.models import User, Department
from django.contrib.auth import get_user_model

# Create department users (example)
dept_user = User.objects.create_user(
    username='examcell',
    email='examcell@college.edu',
    password='examcell123',
    user_type='department'
)
```

### 3. Frontend Setup (Optional)
```bash
cd frontend
npm install
npm run dev
```

## 📱 Usage Examples

### Student Registration
```bash
curl -X POST http://127.0.0.1:8000/api/auth/register/ \
-H "Content-Type: application/json" \
-d '{
  "usn": "1AJ23CS175",
  "college_email": "student@college.edu",
  "password": "password123",
  "confirm_password": "password123",
  "first_name": "John",
  "last_name": "Doe"
}'
```

### Create NOC Request
```bash
curl -X POST http://127.0.0.1:8000/api/noc/api/requests/ \
-H "Content-Type: application/json" \
-H "Authorization: Token your_token" \
-d '{
  "purpose": "Internship at XYZ Company for 6 months",
  "extra_documents": "Offer letter, Company details"
}'
```

### Department Approval
```bash
curl -X POST http://127.0.0.1:8000/api/noc/api/requests/1/approve/ \
-H "Content-Type: application/json" \
-H "Authorization: Token dept_token" \
-d '{
  "comments": "Approved for internship. Submit completion certificate."
}'
```

## 🔐 Security Features

- **Authentication**: Token-based with secure logout
- **Authorization**: Role-based permissions (student/department/admin)
- **Input Validation**: Comprehensive validation for all inputs
- **USN Validation**: Strict format checking with business rules
- **Email Verification**: OTP-based email verification
- **CORS**: Configured for frontend integration
- **File Upload**: Secure file handling for documents

## 📊 System Features

### ✅ Implemented Features
- ✅ Student registration with USN validation
- ✅ Email verification via OTP
- ✅ Token-based authentication
- ✅ NOC request creation and management
- ✅ Multi-department approval workflow
- ✅ Real-time status tracking
- ✅ Comment system for approvals/rejections
- ✅ REST API with comprehensive endpoints
- ✅ Admin panel integration
- ✅ MongoDB integration for analytics
- ✅ File upload support
- ✅ Responsive documentation

### 🚧 Future Enhancements
- 📧 Email notifications for status updates
- 📱 Mobile app (React Native)
- 📊 Analytics dashboard with charts
- 🔔 Real-time notifications (WebSocket)
- 📋 Advanced reporting and exports
- 🔍 Search and filtering capabilities
- 🏢 Multi-college support
- 📱 Progressive Web App (PWA)

## 🛠️ Development & Testing

### Local Development
```bash
# Start Django development server
python manage.py runserver

# Access API documentation
http://127.0.0.1:8000/

# Access admin panel
http://127.0.0.1:8000/admin/
```

### API Testing
Use the built-in web interface at `http://127.0.0.1:8000/` for interactive testing, or use tools like:
- **Postman** for API testing
- **curl** for command-line testing
- **Browser** for GET endpoints

### Database Management
```bash
# View data
python manage.py shell

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate
```

## 📋 System Requirements

### Backend
- Python 3.8+
- Django 5.1+
- MongoDB 4.4+ (optional)
- SQLite (included with Python)

### Frontend (Optional)
- Node.js 16+
- React 18+
- Modern web browser

### Production
- Ubuntu/CentOS server
- Nginx for static files
- Gunicorn for WSGI
- PostgreSQL for production database
- MongoDB for analytics

## 📞 Support & Documentation

- **API Documentation**: `API_DOCUMENTATION.md`
- **Frontend Guide**: `frontend/README.md`
- **Web Interface**: `http://127.0.0.1:8000/`
- **Admin Panel**: `http://127.0.0.1:8000/admin/`

---

## 🎯 Project Summary

TuteeAIO successfully implements a complete student NOC request system with:

1. **Robust Backend**: Django REST API with proper authentication and authorization
2. **Scalable Database**: Dual database approach (SQL + MongoDB) for flexibility
3. **User-Friendly Design**: Intuitive web interface and comprehensive API
4. **Security**: Token-based auth, input validation, and role-based permissions
5. **Workflow Management**: Sequential department approval process
6. **Real-time Updates**: Live status tracking for students and departments
7. **Documentation**: Comprehensive API and user documentation
8. **Extensibility**: Modular design for easy feature additions

The system is production-ready and can be deployed to handle real-world NOC request workflows in educational institutions.

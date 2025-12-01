# TuteeAIO - Student NOC Request System API Documentation

## Overview
TuteeAIO is a student No Objection Certificate (NOC) request system built with Django REST Framework and MongoDB. The system allows students to submit NOC requests and departments to approve/reject them.

## Base URL
```
http://127.0.0.1:8000/
```

## Authentication
The API uses token-based authentication. Include the token in the Authorization header:
```
Authorization: Token your_token_here
```

## User Types
- **student**: Can create and view their own NOC requests
- **department**: Can view and approve/reject NOC requests assigned to their department
- **admin**: Can view all requests and manage the system

## API Endpoints

### Authentication Endpoints

#### 1. Student Registration
**POST** `/api/auth/register/`

Register a new student user.

**Request Body:**
```json
{
    "usn": "1AJ23CS175",
    "college_email": "student@college.edu",
    "password": "securepassword",
    "confirm_password": "securepassword",
    "first_name": "John",
    "last_name": "Doe"
}
```

**Response:**
```json
{
    "id": 1,
    "usn": "1AJ23CS175",
    "college_email": "student@college.edu",
    "department_code": "CS",
    "join_year": 2023
}
```

#### 2. Generate OTP
**POST** `/api/auth/generate-otp/`

Generate OTP for email verification.

**Request Body:**
```json
{
    "email": "student@college.edu"
}
```

#### 3. Verify OTP
**POST** `/api/auth/verify-otp/`

Verify email with OTP.

**Request Body:**
```json
{
    "email": "student@college.edu",
    "otp": "123456"
}
```

#### 4. Login
**POST** `/api/auth/login/`

Login with USN/username and password.

**Request Body:**
```json
{
    "username": "1AJ23CS175",
    "password": "securepassword"
}
```

**Response:**
```json
{
    "token": "your_auth_token_here",
    "user_type": "student",
    "user_id": 1,
    "username": "1AJ23CS175",
    "email": "student@college.edu",
    "usn": "1AJ23CS175"
}
```

#### 5. Logout
**POST** `/api/auth/logout/`

Logout and invalidate token.

### NOC Request Endpoints

#### 1. List/Create NOC Requests
**GET/POST** `/api/noc/api/requests/`

- **GET**: List NOC requests (filtered by user type)
- **POST**: Create new NOC request (students only)

**POST Request Body:**
```json
{
    "purpose": "Internship at XYZ Company",
    "extra_documents": "Offer letter, ID proof",
    "document_upload": null
}
```

#### 2. NOC Request Detail
**GET** `/api/noc/api/requests/{id}/`

Get detailed information about a specific NOC request.

**Response:**
```json
{
    "id": 1,
    "student": 1,
    "student_usn": "1AJ23CS175",
    "student_name": "John Doe",
    "request_date": "2023-10-01T10:00:00Z",
    "purpose": "Internship at XYZ Company",
    "extra_documents": "Offer letter, ID proof",
    "document_upload": null,
    "status": "pending",
    "approvals": [
        {
            "id": 1,
            "department": 1,
            "department_name": "Exam Cell",
            "status": "pending",
            "comments": "",
            "updated_at": "2023-10-01T10:00:00Z"
        }
    ]
}
```

#### 3. Approve NOC Request
**POST** `/api/noc/api/requests/{id}/approve/`

Approve a NOC request (departments only).

**Request Body:**
```json
{
    "comments": "Approved for internship"
}
```

#### 4. Reject NOC Request
**POST** `/api/noc/api/requests/{id}/reject/`

Reject a NOC request (departments only).

**Request Body:**
```json
{
    "comments": "Missing required documents"
}
```

### Dashboard Endpoints

#### 1. Student Dashboard
**GET** `/api/dashboard/student/`

Get student dashboard with all NOC requests and their approval status.

#### 2. Department Dashboard
**GET** `/api/dashboard/department/`

Get department dashboard with pending NOC requests.

### Department Endpoints

#### 1. List Departments
**GET** `/api/noc/departments/`

List all departments in approval order.

## USN Format Validation

The system validates USN format as: `[CollegeCode][JoinYear][DeptCode][RollNo]`

Example: `1AJ23CS175`
- College Code: `1AJ`
- Join Year: `23` (2023)
- Department Code: `CS`
- Roll Number: `175`

**Special Case**: Lateral entry students (roll numbers starting with 4) are assigned to the previous year's batch.

## Approval Workflow

1. Student creates NOC request
2. Request requires approval from 4 departments (in order):
   - Exam Cell
   - Library
   - Accounts
   - HOD (Head of Department)
3. Each department can approve or reject
4. If any department rejects, the entire request is rejected
5. If all departments approve, the request is approved

## Error Handling

The API returns standard HTTP status codes:
- `200`: Success
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

## Sample Usage Flow

1. **Student Registration**:
   ```bash
   curl -X POST http://127.0.0.1:8000/api/auth/register/ \
   -H "Content-Type: application/json" \
   -d '{"usn":"1AJ23CS175","college_email":"student@college.edu","password":"test123","confirm_password":"test123","first_name":"John","last_name":"Doe"}'
   ```

2. **Generate and Verify OTP**:
   ```bash
   curl -X POST http://127.0.0.1:8000/api/auth/generate-otp/ \
   -H "Content-Type: application/json" \
   -d '{"email":"student@college.edu"}'
   
   curl -X POST http://127.0.0.1:8000/api/auth/verify-otp/ \
   -H "Content-Type: application/json" \
   -d '{"email":"student@college.edu","otp":"123456"}'
   ```

3. **Login**:
   ```bash
   curl -X POST http://127.0.0.1:8000/api/auth/login/ \
   -H "Content-Type: application/json" \
   -d '{"username":"1AJ23CS175","password":"test123"}'
   ```

4. **Create NOC Request**:
   ```bash
   curl -X POST http://127.0.0.1:8000/api/noc/api/requests/ \
   -H "Content-Type: application/json" \
   -H "Authorization: Token your_token" \
   -d '{"purpose":"Internship at XYZ Company","extra_documents":"Offer letter"}'
   ```

5. **Department Approval**:
   ```bash
   curl -X POST http://127.0.0.1:8000/api/noc/api/requests/1/approve/ \
   -H "Content-Type: application/json" \
   -H "Authorization: Token dept_token" \
   -d '{"comments":"Approved for internship"}'
   ```

## Development Setup

1. Install dependencies: `pip install django djangorestframework pymongo django-cors-headers`
2. Run migrations: `python manage.py migrate`
3. Create superuser: `python manage.py createsuperuser`
4. Set up departments: `python manage.py setup_departments`
5. Start server: `python manage.py runserver`

## Database

The system uses:
- **SQLite/PostgreSQL**: For Django models (users, authentication)
- **MongoDB**: For NOC request data and advanced querying (optional, also stored in SQL)

Both databases are kept in sync for redundancy and performance optimization.

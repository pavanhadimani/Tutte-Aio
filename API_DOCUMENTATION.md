# CITNC ERP - API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## 🔐 Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

Register a new user in the system.

**Request Body:**
```json
{
  "name": "John Doe",
  "collegeEmail": "john.nc@cambridge.edu.in",
  "phoneNumber": "9876543210",
  "role": "STUDENT",
  "usn": "1CR21CS001",        // Required for STUDENT
  "department": "CSE",         // Required for STUDENT
  "semester": "SEM_5"          // Required for STUDENT
}
```

**Roles:** `STUDENT`, `LIBRARY_STAFF`, `HOD`, `ACCOUNTS_SECTION`, `EXAM_SECTION`

**Departments:** `CSE`, `ISE`, `ECE`, `EEE`, `MECH`, `CIVIL`, `MBA`, `MCA`

**Semesters:** `SEM_1` to `SEM_8`

**Response:** `201 Created`
```json
{
  "message": "Registration successful. Please check your email for OTP verification.",
  "user": {
    "id": "uuid",
    "collegeEmail": "john.nc@cambridge.edu.in",
    "name": "John Doe",
    "role": "STUDENT",
    "usn": "1CR21CS001",
    "department": "CSE",
    "semester": "SEM_5",
    "isEmailVerified": false,
    "isPhoneVerified": false,
    "createdAt": "2025-10-11T00:00:00.000Z"
  }
}
```

---

### 2. Send Login OTP
**POST** `/auth/login/send-otp`

Send OTP to user's college email for login.

**Request Body:**
```json
{
  "collegeEmail": "john.nc@cambridge.edu.in"
}
```

**Response:** `200 OK`
```json
{
  "message": "OTP sent to your college email",
  "email": "john.nc@cambridge.edu.in"
}
```

---

### 3. Verify OTP & Login
**POST** `/auth/login/verify-otp`

Verify OTP and login user.

**Request Body:**
```json
{
  "collegeEmail": "john.nc@cambridge.edu.in",
  "otpCode": "123456"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "collegeEmail": "john.nc@cambridge.edu.in",
    "name": "John Doe",
    "role": "STUDENT",
    "phoneNumber": "9876543210",
    "usn": "1CR21CS001",
    "department": "CSE",
    "semester": "SEM_5",
    "isEmailVerified": true,
    "isPhoneVerified": false,
    "lastLoginAt": "2025-10-11T00:00:00.000Z"
  }
}
```

---

### 4. Resend OTP
**POST** `/auth/resend-otp`

Resend OTP to user's email.

**Request Body:**
```json
{
  "collegeEmail": "john.nc@cambridge.edu.in",
  "purpose": "LOGIN"  // or "EMAIL_VERIFICATION", "PHONE_VERIFICATION"
}
```

**Response:** `200 OK`
```json
{
  "message": "OTP resent successfully",
  "email": "john.nc@cambridge.edu.in"
}
```

---

### 5. Get Current User
**GET** `/auth/me`

Get currently authenticated user details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "collegeEmail": "john.nc@cambridge.edu.in",
    "name": "John Doe",
    "role": "STUDENT",
    "phoneNumber": "9876543210",
    "usn": "1CR21CS001",
    "department": "CSE",
    "semester": "SEM_5",
    "isEmailVerified": true,
    "isPhoneVerified": false,
    "isActive": true,
    "lastLoginAt": "2025-10-11T00:00:00.000Z",
    "createdAt": "2025-10-10T00:00:00.000Z"
  }
}
```

---

### 6. Logout
**POST** `/auth/logout`

Logout current user and create audit log.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Logout successful"
}
```

---

## 📄 NOC System Endpoints

### 1. Create NOC Request
**POST** `/noc`

Create a new NOC request (Students only).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "nocType": "INTERNSHIP",
  "reason": "I need NOC for summer internship at XYZ Company...",
  "additionalDetails": "Internship duration: 2 months",
  "supportingDocs": ["doc1.pdf", "doc2.pdf"]  // Optional
}
```

**NOC Types:**
- `TRANSFER_CERTIFICATE`
- `COURSE_COMPLETION`
- `INTERNSHIP`
- `SCHOLARSHIP`
- `EXAM_HALL_TICKET`
- `LIBRARY_CLEARANCE`
- `FEE_CLEARANCE`
- `OTHER`

**Response:** `201 Created`
```json
{
  "message": "NOC request submitted successfully",
  "nocRequest": {
    "id": "uuid",
    "studentId": "uuid",
    "nocType": "INTERNSHIP",
    "reason": "I need NOC for summer internship...",
    "additionalDetails": "Internship duration: 2 months",
    "overallStatus": "PENDING",
    "createdAt": "2025-10-11T00:00:00.000Z",
    "student": {
      "id": "uuid",
      "name": "John Doe",
      "collegeEmail": "john.nc@cambridge.edu.in",
      "usn": "1CR21CS001",
      "department": "CSE",
      "semester": "SEM_5"
    }
  }
}
```

---

### 2. Get NOC Requests
**GET** `/noc`

Get NOC requests (filtered by role).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:** `200 OK`
```json
{
  "nocRequests": [
    {
      "id": "uuid",
      "nocType": "INTERNSHIP",
      "reason": "I need NOC for...",
      "overallStatus": "PENDING",
      "createdAt": "2025-10-11T00:00:00.000Z",
      "student": {
        "id": "uuid",
        "name": "John Doe",
        "collegeEmail": "john.nc@cambridge.edu.in",
        "usn": "1CR21CS001",
        "department": "CSE",
        "semester": "SEM_5"
      },
      "approvals": [
        {
          "id": "uuid",
          "approverRole": "LIBRARY_STAFF",
          "status": "APPROVED",
          "remarks": "Approved",
          "approvedAt": "2025-10-11T01:00:00.000Z"
        },
        {
          "id": "uuid",
          "approverRole": "HOD",
          "status": "PENDING",
          "remarks": null
        }
      ]
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "pages": 3
  }
}
```

---

### 3. Get NOC Request by ID
**GET** `/noc/:id`

Get single NOC request with full details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "nocRequest": {
    "id": "uuid",
    "nocType": "INTERNSHIP",
    "reason": "I need NOC for summer internship...",
    "additionalDetails": "Internship duration: 2 months",
    "overallStatus": "APPROVED",
    "finalNOCPath": "/uploads/noc-certificates/NOC_1CR21CS001_1234567890.pdf",
    "issuedAt": "2025-10-12T00:00:00.000Z",
    "createdAt": "2025-10-11T00:00:00.000Z",
    "student": {
      "id": "uuid",
      "name": "John Doe",
      "collegeEmail": "john.nc@cambridge.edu.in",
      "phoneNumber": "9876543210",
      "usn": "1CR21CS001",
      "department": "CSE",
      "semester": "SEM_5"
    },
    "approvals": [
      {
        "id": "uuid",
        "approverRole": "LIBRARY_STAFF",
        "status": "APPROVED",
        "remarks": "No pending dues",
        "approvedAt": "2025-10-11T01:00:00.000Z",
        "approver": {
          "id": "uuid",
          "name": "Library Admin",
          "role": "LIBRARY_STAFF",
          "collegeEmail": "library.nc@cambridge.edu.in"
        }
      }
    ]
  }
}
```

---

### 4. Approve/Reject NOC
**POST** `/noc/:id/approve`

Approve or reject NOC request (Staff only).

**Headers:**
```
Authorization: Bearer <token>
```

**Allowed Roles:** `LIBRARY_STAFF`, `HOD`, `ACCOUNTS_SECTION`, `EXAM_SECTION`

**Request Body:**
```json
{
  "status": "APPROVED",  // or "REJECTED"
  "remarks": "All clearances completed"  // Optional for APPROVED, Required for REJECTED
}
```

**Response:** `200 OK`
```json
{
  "message": "NOC request approved successfully",
  "overallStatus": "PENDING"  // or "APPROVED" if all roles approved
}
```

---

### 5. Get NOC Statistics
**GET** `/noc/statistics`

Get NOC statistics for current user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (Student):** `200 OK`
```json
{
  "stats": [
    {
      "overallStatus": "PENDING",
      "_count": 5
    },
    {
      "overallStatus": "APPROVED",
      "_count": 10
    },
    {
      "overallStatus": "REJECTED",
      "_count": 2
    }
  ]
}
```

**Response (Staff):** `200 OK`
```json
{
  "stats": {
    "pendingApprovals": 15
  }
}
```

---

## 👤 User Management Endpoints

### 1. Get User Profile
**GET** `/users/profile`

Get current user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "collegeEmail": "john.nc@cambridge.edu.in",
    "name": "John Doe",
    "role": "STUDENT",
    "phoneNumber": "9876543210",
    "usn": "1CR21CS001",
    "department": "CSE",
    "semester": "SEM_5",
    "isEmailVerified": true,
    "isPhoneVerified": false,
    "isActive": true,
    "lastLoginAt": "2025-10-11T00:00:00.000Z",
    "createdAt": "2025-10-10T00:00:00.000Z"
  }
}
```

---

### 2. Update User Profile
**PUT** `/users/profile`

Update current user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Updated Doe",
  "phoneNumber": "9876543211"
}
```

**Response:** `200 OK`
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "uuid",
    "collegeEmail": "john.nc@cambridge.edu.in",
    "name": "John Updated Doe",
    "phoneNumber": "9876543211",
    "updatedAt": "2025-10-11T00:00:00.000Z"
  }
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error",
  "message": "Invalid input data",
  "details": [
    {
      "field": "collegeEmail",
      "message": "Email must end with .nc@cambridge.edu.in"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied",
  "message": "This action requires one of these roles: STUDENT"
}
```

### 404 Not Found
```json
{
  "error": "Not found",
  "message": "The requested record was not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Something went wrong"
}
```

---

## 🔒 Authorization Matrix

| Endpoint | Student | Library | HOD | Accounts | Exam | Admin |
|----------|---------|---------|-----|----------|------|-------|
| POST /noc | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| GET /noc (own) | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| GET /noc (pending) | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| POST /noc/:id/approve | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| GET /users/profile | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PUT /users/profile | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 📧 Email Notifications

Automatic email notifications are sent for:
- OTP for email verification
- OTP for login
- NOC request approval
- NOC request rejection
- NOC request full approval (with download link)

---

## 🔄 Rate Limiting

(To be implemented)
- 100 requests per 15 minutes per IP
- 20 login attempts per hour per email

---

## 📝 Notes

- All timestamps are in ISO 8601 format (UTC)
- College email must end with `.nc@cambridge.edu.in`
- Phone numbers must be 10-digit Indian numbers (starting with 6-9)
- USN must be exactly 10 characters
- OTP expires in 10 minutes
- JWT tokens expire in 7 days
- All IDs are UUIDs

---

**API Version:** 1.0.0  
**Last Updated:** October 2025

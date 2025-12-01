# React Frontend for TuteeAIO NOC System

This directory contains the React frontend for the TuteeAIO Student NOC Request System.

## Features

- **Student Portal**: Registration, login, NOC request creation and tracking
- **Department Portal**: Review and approve/reject NOC requests
- **Responsive Design**: Modern UI with mobile support
- **Real-time Updates**: Live status updates for NOC requests

## Project Structure

```
frontend/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── OTPVerification.jsx
│   │   ├── Student/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateNOC.jsx
│   │   │   └── NOCStatus.jsx
│   │   ├── Department/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ReviewRequest.jsx
│   │   │   └── ApprovalHistory.jsx
│   │   └── Common/
│   │       ├── Header.jsx
│   │       ├── Sidebar.jsx
│   │       └── Layout.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── auth.js
│   │   └── noc.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── styles/
│   │   ├── global.css
│   │   └── components.css
│   ├── App.jsx
│   └── index.js
├── package.json
└── README.md
```

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create `.env` file:
   ```
   REACT_APP_API_BASE_URL=http://127.0.0.1:8000
   REACT_APP_API_VERSION=v1
   ```

3. **Start Development Server**:
   ```bash
   npm start
   ```

## API Integration

The frontend integrates with the Django REST API using these key endpoints:

### Authentication
- `POST /api/auth/register/` - Student registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/verify-otp/` - OTP verification

### NOC Management
- `GET /api/noc/api/requests/` - List NOC requests
- `POST /api/noc/api/requests/` - Create new NOC request
- `POST /api/noc/api/requests/{id}/approve/` - Approve request
- `POST /api/noc/api/requests/{id}/reject/` - Reject request

### Dashboards
- `GET /api/dashboard/student/` - Student dashboard data
- `GET /api/dashboard/department/` - Department dashboard data

## Key Features Implementation

### Student Workflow
1. **Registration**: USN validation, email verification
2. **Dashboard**: View all NOC requests and their status
3. **Create NOC**: Form with purpose, documents, file uploads
4. **Track Progress**: Real-time status updates with department feedback

### Department Workflow
1. **Login**: Department-specific authentication
2. **Review Queue**: List of pending NOC requests
3. **Approval Process**: Approve/reject with comments
4. **History**: View all processed requests

### Security Features
- Token-based authentication
- Role-based access control
- Input validation
- CSRF protection
- Secure file uploads

## Technology Stack

- **React 18+** - Frontend framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Material-UI / Tailwind CSS** - UI components and styling
- **React Hook Form** - Form handling and validation
- **React Query** - Server state management
- **React Toastify** - Notifications

## Development Guidelines

1. **Component Structure**: Use functional components with hooks
2. **State Management**: React Query for server state, useState for local state
3. **Error Handling**: Consistent error boundaries and user feedback
4. **Code Style**: ESLint + Prettier configuration
5. **Testing**: Jest + React Testing Library

## Sample API Usage

```javascript
// Student registration
const registerStudent = async (data) => {
  const response = await axios.post('/api/auth/register/', {
    usn: data.usn,
    college_email: data.email,
    password: data.password,
    confirm_password: data.confirmPassword,
    first_name: data.firstName,
    last_name: data.lastName
  });
  return response.data;
};

// Create NOC request
const createNOCRequest = async (data) => {
  const response = await axios.post('/api/noc/api/requests/', {
    purpose: data.purpose,
    extra_documents: data.documents,
    document_upload: data.file
  }, {
    headers: {
      'Authorization': `Token ${localStorage.getItem('token')}`,
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};
```

## Deployment

### Production Build
```bash
npm run build
```

### Environment-Specific Configs
- **Development**: `npm start`
- **Testing**: `npm test`
- **Production**: `npm run build && serve -s build`

## Future Enhancements

1. **Real-time Notifications**: WebSocket integration for live updates
2. **Mobile App**: React Native version
3. **Analytics Dashboard**: Request statistics and reports
4. **Document Management**: Advanced file handling and preview
5. **Offline Support**: Progressive Web App features

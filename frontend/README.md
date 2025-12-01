# CITNC College ERP - Frontend

React frontend for CITNC College ERP system with Tailwind CSS v3.

## Features

### Phase 1: Authentication System ✅
- OTP-based email authentication using college email
- Role-based access control (Student, Library Staff, HOD, Accounts, Exam Section)
- Email and phone verification tracking
- JWT token-based sessions
- Protected routes

### Phase 2: NOC System ✅
- Student NOC request submission
- Multi-role approval workflow
- Real-time approval status tracking
- NOC certificate download
- Email notifications

### Phase 3+: Future Modules 🔜
- All future ERP modules scaffolded with "Coming Soon" pages
- Includes: Attendance, Fees, Library, Timetable, Examinations, etc.

## Tech Stack

- **Framework:** React 18
- **Styling:** Tailwind CSS v3
- **Routing:** React Router v6
- **State Management:** Context API
- **HTTP Client:** Axios
- **Notifications:** React Toastify

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
# .env file is already created with default values
# Update REACT_APP_API_URL if your backend is on a different port
```

3. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js            # Navigation bar
│   │   ├── Footer.js            # Footer component
│   │   └── PrivateRoute.js      # Route protection
│   ├── context/
│   │   └── AuthContext.js       # Authentication context
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── Login.js         # Login page
│   │   │   └── Register.js      # Registration page
│   │   ├── noc/
│   │   │   ├── NOCList.js       # NOC requests list
│   │   │   ├── NOCCreate.js     # Create NOC request
│   │   │   └── NOCDetail.js     # NOC request details
│   │   ├── staff/
│   │   │   └── Approvals.js     # Staff approval page
│   │   ├── Home.js              # Landing page
│   │   ├── Dashboard.js         # User dashboard
│   │   ├── Profile.js           # User profile
│   │   ├── ComingSoon.js        # Coming soon template
│   │   └── Unauthorized.js      # Access denied page
│   ├── services/
│   │   ├── api.js               # Axios configuration
│   │   └── apiService.js        # API service methods
│   ├── App.js                   # Main app component
│   ├── index.js                 # App entry point
│   └── index.css                # Tailwind CSS imports
├── tailwind.config.js           # Tailwind configuration
├── postcss.config.js            # PostCSS configuration
└── package.json
```

## Available Routes

### Public Routes
- `/` - Home/Landing page
- `/login` - Login page
- `/register` - Registration page

### Protected Routes (Student)
- `/dashboard` - Student dashboard
- `/profile` - User profile
- `/noc` - NOC requests list
- `/noc/create` - Create new NOC request
- `/noc/:id` - NOC request details

### Protected Routes (Staff)
- `/dashboard` - Staff dashboard
- `/approvals` - Pending NOC approvals

### Coming Soon Routes
- `/attendance` - Attendance management
- `/grades` - Grades & results
- `/timetable` - Timetable
- `/fees` - Fee management
- `/library` - Library management
- `/events` - Events & notices
- `/exam` - Examination module
- `/faculty` - Faculty management
- `/students` - Student management
- `/reports` - Reports & analytics
- `/materials` - Study materials
- `/admin` - Admin controls

## Tailwind CSS Classes

The project uses Tailwind CSS v3 with custom color configurations:

```js
colors: {
  primary: {
    DEFAULT: '#2563eb',
    dark: '#1e40af',
    light: '#3b82f6',
  },
  secondary: '#64748b',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
}
```

## User Roles

1. **STUDENT** - Submit NOC requests, view status
2. **LIBRARY_STAFF** - Approve/reject NOC requests
3. **HOD** - Approve/reject NOC requests
4. **ACCOUNTS_SECTION** - Approve/reject NOC requests
5. **EXAM_SECTION** - Final approval for NOC requests

## Key Features

### Authentication
- Email must end with `.nc@cambridge.edu.in`
- OTP-based verification (no passwords)
- Phone number required but not used for login
- JWT tokens stored in localStorage

### NOC Workflow
1. Student submits NOC request
2. Approval required from all 4 roles (any order)
3. Email notifications at each stage
4. PDF certificate generation on full approval
5. Download approved NOC from student portal

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Responsive navigation
- Optimized for all screen sizes

## Environment Variables

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

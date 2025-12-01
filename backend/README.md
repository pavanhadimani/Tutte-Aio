# CITNC College ERP - Backend

Backend server for CITNC College ERP system built with Express.js, Node.js, Prisma ORM, and MySQL.

## Features

### Phase 1: Authentication System
- ✅ OTP-based email authentication (college email only)
- ✅ Role-based access control (Student, Library Staff, HOD, Accounts Section, Exam Section)
- ✅ Email and phone verification tracking
- ✅ JWT token-based sessions

### Phase 2: NOC System
- ✅ Student NOC request submission
- ✅ Multi-role approval workflow (Library, HOD, Accounts, Exam Section)
- ✅ Automatic NOC PDF generation
- ✅ Email notifications at each stage
- ✅ Audit logging

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **ORM:** Prisma
- **Authentication:** JWT
- **Email:** Nodemailer
- **PDF Generation:** PDFKit

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database and email credentials
```

3. Set up database:
```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed database
npm run prisma:seed
```

4. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login/send-otp` - Send login OTP to email
- `POST /api/auth/login/verify-otp` - Verify OTP and login
- `POST /api/auth/resend-otp` - Resend OTP
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - Logout (protected)

### NOC System
- `POST /api/noc` - Create NOC request (Student only)
- `GET /api/noc` - Get NOC requests (role-based)
- `GET /api/noc/:id` - Get single NOC request
- `POST /api/noc/:id/approve` - Approve/reject NOC (Staff only)
- `GET /api/noc/statistics` - Get NOC statistics

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

## Database Schema

See `prisma/schema.prisma` for complete schema definition.

### Key Models:
- **User** - All users (students and staff)
- **OTP** - OTP records for authentication
- **NOCRequest** - NOC requests from students
- **NOCApproval** - Approval records for each role
- **AuditLog** - System audit trail

## Project Structure

```
backend/
├── config/
│   └── database.js          # Prisma client configuration
├── controllers/
│   ├── auth.controller.js   # Authentication logic
│   ├── noc.controller.js    # NOC system logic
│   └── user.controller.js   # User management logic
├── middleware/
│   ├── auth.middleware.js   # Authentication middleware
│   ├── errorHandler.js      # Error handling middleware
│   └── validators.js        # Request validation
├── routes/
│   ├── auth.routes.js       # Auth routes
│   ├── noc.routes.js        # NOC routes
│   └── user.routes.js       # User routes
├── utils/
│   ├── audit.util.js        # Audit logging utilities
│   ├── email.util.js        # Email sending utilities
│   ├── jwt.util.js          # JWT utilities
│   └── pdf.util.js          # PDF generation utilities
├── prisma/
│   └── schema.prisma        # Database schema
├── uploads/                 # File uploads directory
├── .env.example             # Environment variables template
├── .gitignore
├── package.json
└── server.js                # Main server file
```

## Environment Variables

```env
DATABASE_URL=mysql://user:password@localhost:3306/citnc_erp
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=CITNC ERP <noreply@citnc-erp.com>
OTP_EXPIRY_MINUTES=10
FRONTEND_URL=http://localhost:3000
```

## License

MIT

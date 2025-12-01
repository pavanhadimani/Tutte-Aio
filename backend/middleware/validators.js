import { body, param, query, validationResult } from 'express-validator';

// Middleware to handle validation results
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const validateRegister = [
  body('collegeEmail')
    .isEmail()
    .withMessage('Invalid email format')
    .custom((value) => {
      if (!value.endsWith('.nc@cambridge.edu.in')) {
        throw new Error('Email must end with .nc@cambridge.edu.in');
      }
      return true;
    }),
  body('phoneNumber')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Invalid Indian phone number'),
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Name must be between 3 and 100 characters'),
  body('role')
    .isIn(['STUDENT', 'LIBRARY_STAFF', 'HOD', 'ACCOUNTS_SECTION', 'EXAM_SECTION'])
    .withMessage('Invalid role'),
  body('usn')
    .optional()
    .trim()
    .isLength({ min: 10, max: 10 })
    .withMessage('USN must be exactly 10 characters'),
  body('department')
    .optional()
    .isIn(['CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA'])
    .withMessage('Invalid department'),
  body('semester')
    .optional()
    .isIn(['SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'])
    .withMessage('Invalid semester')
];

export const validateLogin = [
  body('collegeEmail')
    .isEmail()
    .withMessage('Invalid email format')
    .custom((value) => {
      if (!value.endsWith('.nc@cambridge.edu.in')) {
        throw new Error('Email must end with .nc@cambridge.edu.in');
      }
      return true;
    })
];

export const validateStaffLogin = [
  body('collegeEmail')
    .isEmail()
    .withMessage('Invalid email format')
    .custom((value) => {
      // Staff emails end with @cambridge.edu.in (without .nc)
      if (!value.endsWith('@cambridge.edu.in') || value.endsWith('.nc@cambridge.edu.in')) {
        throw new Error('Email must end with @cambridge.edu.in (staff email)');
      }
      return true;
    }),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
];

export const validateVerifyOTP = [
  body('collegeEmail')
    .isEmail()
    .withMessage('Invalid email format'),
  body('otpCode')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be 6 digits')
];

export const validateNOCRequest = [
  body('nocType')
    .isIn(['TRANSFER_CERTIFICATE', 'COURSE_COMPLETION', 'INTERNSHIP', 'SCHOLARSHIP', 'EXAM_HALL_TICKET', 'LIBRARY_CLEARANCE', 'FEE_CLEARANCE', 'OTHER'])
    .withMessage('Invalid NOC type'),
  body('reason')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Reason must be between 10 and 1000 characters'),
  body('additionalDetails')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Additional details must not exceed 2000 characters')
];

export const validateNOCApproval = [
  param('id')
    .isUUID()
    .withMessage('Invalid NOC request ID'),
  body('status')
    .isIn(['APPROVED', 'REJECTED'])
    .withMessage('Status must be either APPROVED or REJECTED'),
  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Remarks must not exceed 500 characters')
];

// Academic Event Validators
export const validateCreateEvent = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('eventType')
    .isIn(['INTERNAL_TEST', 'PRACTICAL', 'SEMESTER_EXAM', 'ASSIGNMENT', 'PROJECT_SUBMISSION', 'VIVA', 'WORKSHOP', 'OTHER'])
    .withMessage('Invalid event type'),
  body('department')
    .isIn(['CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA'])
    .withMessage('Invalid department'),
  body('semester')
    .isIn(['SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'])
    .withMessage('Invalid semester'),
  body('subject')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Subject must not exceed 100 characters'),
  body('section')
    .optional()
    .trim()
    .isLength({ max: 10 })
    .withMessage('Section must not exceed 10 characters'),
  body('scheduledAt')
    .isISO8601()
    .withMessage('Invalid scheduled date/time'),
  body('endTime')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date/time'),
  body('venue')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Venue must not exceed 200 characters'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 480 })
    .withMessage('Duration must be between 1 and 480 minutes'),
  body('maxMarks')
    .optional()
    .isInt({ min: 1, max: 200 })
    .withMessage('Max marks must be between 1 and 200')
];

export const validateUpdateEvent = [
  param('id')
    .isUUID()
    .withMessage('Invalid event ID'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('eventType')
    .optional()
    .isIn(['INTERNAL_TEST', 'PRACTICAL', 'SEMESTER_EXAM', 'ASSIGNMENT', 'PROJECT_SUBMISSION', 'VIVA', 'WORKSHOP', 'OTHER'])
    .withMessage('Invalid event type'),
  body('department')
    .optional()
    .isIn(['CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA'])
    .withMessage('Invalid department'),
  body('semester')
    .optional()
    .isIn(['SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'])
    .withMessage('Invalid semester'),
  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('Invalid scheduled date/time'),
  body('endTime')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date/time'),
  body('venue')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Venue must not exceed 200 characters'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 480 })
    .withMessage('Duration must be between 1 and 480 minutes')
];

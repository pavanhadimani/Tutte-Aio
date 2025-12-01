import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validators.js';
import {
  getFeeStructure,
  getPendingFees,
  getTransactionHistory,
  recordPayment,
  getReceipt,
  submitPayment,
  getPendingVerifications,
  verifyPayment,
  getPaymentScreenshot
} from '../controllers/fees.controller.js';

const router = express.Router();

// Configure multer for payment screenshot uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/payment-screenshots/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'payment-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
});

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/fees/structure
 * @desc    Get fee structure for department and semester
 * @access  Private (All users)
 */
router.get('/structure', getFeeStructure);

/**
 * @route   GET /api/fees/pending
 * @desc    Get pending fees for a student
 * @access  Private (Students: own fees, Staff: any student)
 */
router.get('/pending', getPendingFees);

/**
 * @route   GET /api/fees/history
 * @desc    Get transaction history
 * @access  Private (Students: own history, Staff: any student)
 */
router.get('/history', getTransactionHistory);

/**
 * @route   POST /api/fees/payment
 * @desc    Record a payment
 * @access  Private (Staff only)
 */
router.post(
  '/payment',
  authorize('hod', 'admin', 'accounts'),
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('amountPaid')
      .notEmpty()
      .isFloat({ min: 1 })
      .withMessage('Valid amount is required'),
    body('paymentMode')
      .isIn(['CASH', 'CARD', 'UPI', 'NET_BANKING', 'CHEQUE', 'DEMAND_DRAFT'])
      .withMessage('Invalid payment mode'),
    body('feeCategory')
      .isIn(['TUITION', 'EXAM', 'LIBRARY', 'OTHER'])
      .withMessage('Invalid fee category')
  ],
  validate,
  recordPayment
);

/**
 * @route   GET /api/fees/receipt/:id
 * @desc    Get receipt PDF for a transaction
 * @access  Private (Owner or Staff)
 */
router.get('/receipt/:id', getReceipt);

/**
 * @route   POST /api/fees/submit
 * @desc    Submit payment with screenshot (Student)
 * @access  Private (Student only)
 */
router.post(
  '/submit',
  upload.single('screenshot'),
  [
    body('amountPaid')
      .notEmpty()
      .isFloat({ min: 1 })
      .withMessage('Valid amount is required'),
    body('paymentMode')
      .isIn(['UPI', 'ONLINE', 'CASH'])
      .withMessage('Invalid payment mode'),
    body('feeCategory')
      .notEmpty()
      .withMessage('Fee category is required')
  ],
  validate,
  submitPayment
);

/**
 * @route   GET /api/fees/pending-verifications
 * @desc    Get payments pending verification (Staff - Accounts)
 * @access  Private (Accounts Section only)
 */
router.get(
  '/pending-verifications',
  authorize('accounts_section', 'admin', 'hod'),
  getPendingVerifications
);

/**
 * @route   PUT /api/fees/verify/:id
 * @desc    Verify or reject a payment (Staff - Accounts)
 * @access  Private (Accounts Section only)
 */
router.put(
  '/verify/:id',
  authorize('accounts_section', 'admin', 'hod'),
  [
    body('action')
      .isIn(['VERIFIED', 'REJECTED'])
      .withMessage('Invalid action'),
    body('verificationRemarks')
      .optional()
      .isString()
  ],
  validate,
  verifyPayment
);

/**
 * @route   GET /api/fees/screenshot/:id
 * @desc    Get payment screenshot
 * @access  Private (Owner or Staff)
 */
router.get('/screenshot/:id', getPaymentScreenshot);

export default router;

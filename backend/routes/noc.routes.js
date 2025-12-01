import express from 'express';
import multer from 'multer';
import path from 'path';
import { 
  createNOCRequest,
  getNOCRequests,
  getNOCRequestById,
  processNOCApproval,
  getNOCStatistics
} from '../controllers/noc.controller.js';
import { 
  authenticate, 
  authorize
} from '../middleware/auth.middleware.js';
import { validateNOCRequest, validateNOCApproval } from '../middleware/validators.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/noc-documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${req.user.usn}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only PDF, JPG, JPEG, and PNG files are allowed'));
  }
});

// All routes require authentication
router.use(authenticate);

// Student routes - Authentication + Role check ensures security
router.post(
  '/',
  authorize('STUDENT'),
  validateNOCRequest,
  createNOCRequest
);

router.get('/', getNOCRequests);
router.get('/statistics', getNOCStatistics);
router.get('/:id', getNOCRequestById);

// Staff routes (Library, HOD, Accounts, Exam Section)
router.post(
  '/:id/approve',
  authorize('LIBRARY_STAFF', 'HOD', 'ACCOUNTS_SECTION', 'EXAM_SECTION'),
  validateNOCApproval,
  processNOCApproval
);

export default router;

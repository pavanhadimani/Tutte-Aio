import express from 'express';
import { body } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validators.js';
import { uploadDocument as uploadDocumentMiddleware } from '../utils/fileUpload.util.js';
import {
  getMyDocuments,
  uploadDocument,
  downloadDocument,
  deleteDocument,
  getAllDocuments
} from '../controllers/documents.controller.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/documents/my
 * @desc    Get current user's documents
 * @access  Private
 */
router.get('/my', getMyDocuments);

/**
 * @route   POST /api/documents/upload
 * @desc    Upload a document
 * @access  Private
 */
router.post(
  '/upload',
  uploadDocumentMiddleware.single('file'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('category')
      .isIn(['ID_PROOF', 'CERTIFICATE', 'MARKSHEET', 'PHOTO', 'OTHER'])
      .withMessage('Invalid category')
  ],
  validate,
  uploadDocument
);

/**
 * @route   GET /api/documents/:id/download
 * @desc    Download a document
 * @access  Private (Owner or Staff)
 */
router.get('/:id/download', downloadDocument);

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete a document
 * @access  Private (Owner only)
 */
router.delete('/:id', deleteDocument);

/**
 * @route   GET /api/documents/all
 * @desc    Get all documents (staff only)
 * @access  Private (Staff only)
 */
router.get('/all', authorize('hod', 'admin', 'faculty', 'library'), getAllDocuments);

export default router;

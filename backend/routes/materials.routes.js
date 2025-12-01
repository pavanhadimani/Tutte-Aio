import express from 'express';
import { body } from 'express-validator';
import {
  getMaterials,
  getMaterialById,
  uploadMaterial,
  downloadMaterial,
  deleteMaterial
} from '../controllers/materials.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadMaterial as uploadMiddleware } from '../utils/fileUpload.util.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/materials
 * Get all materials (filtered by query params)
 * Students see only their dept/semester
 * Staff can filter by any dept/semester
 */
router.get('/', getMaterials);

/**
 * GET /api/materials/:id
 * Get single material by ID
 */
router.get('/:id', getMaterialById);

/**
 * GET /api/materials/:id/download
 * Download material file (increments download counter)
 */
router.get('/:id/download', downloadMaterial);

/**
 * POST /api/materials
 * Upload new material (staff only)
 * Requires: file, title, department, semester, subject
 * Optional: description, category
 */
router.post(
  '/',
  authorize('HOD', 'ADMIN', 'FACULTY'),
  uploadMiddleware.single('file'),
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be 3-200 characters'),
    body('department')
      .notEmpty()
      .withMessage('Department is required'),
    body('semester')
      .notEmpty()
      .withMessage('Semester is required'),
    body('subject')
      .trim()
      .notEmpty()
      .withMessage('Subject is required')
  ],
  uploadMaterial
);

/**
 * DELETE /api/materials/:id
 * Delete material (staff only - uploader or admin)
 */
router.delete(
  '/:id',
  authorize('HOD', 'ADMIN', 'FACULTY'),
  deleteMaterial
);

export default router;

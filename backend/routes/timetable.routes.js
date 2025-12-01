import express from 'express';
import { body, query } from 'express-validator';
import {
  getTimetable,
  getSubjects,
  createSubject,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  bulkCreateTimetable
} from '../controllers/timetable.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// ==================== PUBLIC ROUTES ====================

/**
 * GET /api/timetable
 * Get timetable entries (public, filtered by query params)
 * Query params: department, semester, section
 */
router.get(
  '/timetable',
  [
    query('department').optional().isString(),
    query('semester').optional().isString(),
    query('section').optional().isString()
  ],
  getTimetable
);

// ==================== STAFF-ONLY ROUTES ====================

/**
 * GET /api/timetable/subjects
 * Get all subjects for selection (staff only)
 */
router.get(
  '/timetable/subjects',
  authenticate,
  authorize('HOD', 'ADMIN', 'FACULTY', 'STAFF'),
  getSubjects
);

/**
 * POST /api/timetable/subjects
 * Create a new subject (staff only)
 */
router.post(
  '/timetable/subjects',
  authenticate,
  authorize('HOD', 'ADMIN', 'FACULTY'),
  [
    body('code')
      .trim()
      .notEmpty()
      .withMessage('Subject code is required')
      .isLength({ min: 3, max: 20 })
      .withMessage('Subject code must be 3-20 characters'),
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Subject name is required')
      .isLength({ min: 2, max: 200 })
      .withMessage('Subject name must be 2-200 characters'),
    body('faculty')
      .trim()
      .notEmpty()
      .withMessage('Faculty name is required'),
    body('category')
      .optional()
      .isIn(['CORE', 'INTEGRATED', 'ELECTIVE'])
      .withMessage('Invalid category'),
    body('credits')
      .optional()
      .isInt({ min: 0, max: 10 })
      .withMessage('Credits must be between 0 and 10'),
    body('department')
      .notEmpty()
      .withMessage('Department is required')
      .isIn(['CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA'])
      .withMessage('Invalid department'),
    body('semester')
      .notEmpty()
      .withMessage('Semester is required')
      .isIn(['SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'])
      .withMessage('Invalid semester'),
    body('section')
      .optional()
      .trim()
      .isLength({ max: 5 })
      .withMessage('Section must be max 5 characters')
  ],
  createSubject
);

/**
 * POST /api/timetable/entries
 * Create a new timetable entry (staff only)
 */
router.post(
  '/timetable/entries',
  authenticate,
  authorize('HOD', 'ADMIN', 'FACULTY'),
  [
    body('dayOfWeek')
      .notEmpty()
      .isInt({ min: 1, max: 6 })
      .withMessage('dayOfWeek must be 1 (Mon) to 6 (Sat)'),
    body('startTime')
      .notEmpty()
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('startTime must be in HH:mm format (e.g., "08:30")'),
    body('endTime')
      .notEmpty()
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('endTime must be in HH:mm format (e.g., "09:20")'),
    body('subjectId')
      .optional()
      .isInt()
      .withMessage('subjectId must be an integer'),
    body('department')
      .notEmpty()
      .withMessage('Department is required')
      .isIn(['CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA'])
      .withMessage('Invalid department'),
    body('semester')
      .notEmpty()
      .withMessage('Semester is required')
      .isIn(['SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'])
      .withMessage('Invalid semester'),
    body('section')
      .optional()
      .trim()
      .isLength({ max: 5 })
      .withMessage('Section must be max 5 characters'),
    body('room')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Room must be max 50 characters'),
    body('slotNumber')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Slot number must be between 1 and 10'),
    body('isBreak')
      .optional()
      .isBoolean()
      .withMessage('isBreak must be a boolean')
  ],
  createTimetableEntry
);

/**
 * PUT /api/timetable/entries/:id
 * Update a timetable entry (staff only)
 */
router.put(
  '/timetable/entries/:id',
  authenticate,
  authorize('HOD', 'ADMIN', 'FACULTY'),
  [
    body('dayOfWeek')
      .optional()
      .isInt({ min: 1, max: 6 })
      .withMessage('dayOfWeek must be 1 (Mon) to 6 (Sat)'),
    body('startTime')
      .optional()
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('startTime must be in HH:mm format'),
    body('endTime')
      .optional()
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('endTime must be in HH:mm format'),
    body('subjectId')
      .optional()
      .isInt()
      .withMessage('subjectId must be an integer')
  ],
  updateTimetableEntry
);

/**
 * DELETE /api/timetable/entries/:id
 * Delete a timetable entry (staff only)
 */
router.delete(
  '/timetable/entries/:id',
  authenticate,
  authorize('HOD', 'ADMIN', 'FACULTY'),
  deleteTimetableEntry
);

/**
 * POST /api/timetable/bulk
 * Bulk create timetable entries (staff only)
 */
router.post(
  '/timetable/bulk',
  authenticate,
  authorize('HOD', 'ADMIN'),
  [
    body('entries')
      .isArray({ min: 1 })
      .withMessage('entries must be a non-empty array')
  ],
  bulkCreateTimetable
);

export default router;

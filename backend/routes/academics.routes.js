import express from 'express';
import {
  getEvents,
  getEventById,
  getUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/academics.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateCreateEvent, validateUpdateEvent } from '../middleware/validators.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Public routes (all authenticated users)
router.get('/events', getEvents);
router.get('/events/upcoming', getUpcomingEvents);
router.get('/events/:id', getEventById);

// Staff-only routes
router.post('/events', validateCreateEvent, createEvent);
router.put('/events/:id', validateUpdateEvent, updateEvent);
router.delete('/events/:id', deleteEvent);

export default router;

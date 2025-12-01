import { validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { createAuditLog } from '../utils/audit.util.js';

// Get all academic events (filtered by department/semester)
export const getEvents = async (req, res) => {
  try {
    const { department, semester, eventType, upcoming } = req.query;
    const user = req.user;

    // Build filter object
    const where = {
      isActive: true,
    };

    // If student, filter by their department and semester
    if (user.userType === 'student') {
      where.department = user.department;
      where.semester = user.semester;
    } else if (department) {
      where.department = department;
    }

    if (semester) {
      where.semester = semester;
    }

    if (eventType) {
      where.eventType = eventType;
    }

    // Filter for upcoming events only
    if (upcoming === 'true') {
      where.scheduledAt = {
        gte: new Date(), // Events from now onwards
      };
    }

    const events = await prisma.academicEvent.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            staffId: true,
            designation: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    res.json({
      events,
      total: events.length,
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      error: 'Failed to fetch events',
      message: error.message,
    });
  }
};

// Get single event by ID
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await prisma.academicEvent.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            staffId: true,
            designation: true,
            department: true,
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist',
      });
    }

    res.json({ event });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({
      error: 'Failed to fetch event',
      message: error.message,
    });
  }
};

// Get upcoming events (next 7 days)
export const getUpcomingEvents = async (req, res) => {
  try {
    const user = req.user;
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const where = {
      isActive: true,
      scheduledAt: {
        gte: now,
        lte: nextWeek,
      },
    };

    // Filter by user's department and semester for students
    if (user.userType === 'student') {
      where.department = user.department;
      where.semester = user.semester;
    }

    const events = await prisma.academicEvent.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            designation: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    res.json({
      events,
      total: events.length,
      period: {
        from: now,
        to: nextWeek,
      },
    });
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    res.status(500).json({
      error: 'Failed to fetch upcoming events',
      message: error.message,
    });
  }
};

// Create new event (Staff only)
export const createEvent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      eventType,
      department,
      semester,
      subject,
      section,
      scheduledAt,
      endTime,
      venue,
      duration,
      instructions,
      syllabus,
      maxMarks,
    } = req.body;

    const staffId = req.user.id;

    const event = await prisma.academicEvent.create({
      data: {
        title,
        description,
        eventType,
        department,
        semester,
        subject,
        section,
        scheduledAt: new Date(scheduledAt),
        endTime: endTime ? new Date(endTime) : null,
        venue,
        duration,
        instructions,
        syllabus,
        maxMarks,
        createdById: staffId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            staffId: true,
            designation: true,
          },
        },
      },
    });

    // Create audit log
    await createAuditLog(
      null,
      'EVENT_CREATE',
      'ACADEMIC_EVENT',
      event.id,
      { title, eventType, department, semester },
      req,
      staffId
    );

    res.status(201).json({
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      error: 'Failed to create event',
      message: error.message,
    });
  }
};

// Update event (Staff only)
export const updateEvent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = { ...req.body };

    // Convert date strings to Date objects
    if (updateData.scheduledAt) {
      updateData.scheduledAt = new Date(updateData.scheduledAt);
    }
    if (updateData.endTime) {
      updateData.endTime = new Date(updateData.endTime);
    }

    const event = await prisma.academicEvent.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            staffId: true,
            designation: true,
          },
        },
      },
    });

    // Create audit log
    await createAuditLog(
      null,
      'EVENT_UPDATE',
      'ACADEMIC_EVENT',
      event.id,
      { title: event.title, changes: Object.keys(updateData) },
      req,
      req.user.id
    );

    res.json({
      message: 'Event updated successfully',
      event,
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The event you are trying to update does not exist',
      });
    }
    console.error('Error updating event:', error);
    res.status(500).json({
      error: 'Failed to update event',
      message: error.message,
    });
  }
};

// Delete event (Staff only)
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete by setting isActive to false
    const event = await prisma.academicEvent.update({
      where: { id },
      data: { isActive: false },
    });

    // Create audit log
    await createAuditLog(
      null,
      'EVENT_DELETE',
      'ACADEMIC_EVENT',
      event.id,
      { title: event.title },
      req,
      req.user.id
    );

    res.json({
      message: 'Event deleted successfully',
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The event you are trying to delete does not exist',
      });
    }
    console.error('Error deleting event:', error);
    res.status(500).json({
      error: 'Failed to delete event',
      message: error.message,
    });
  }
};

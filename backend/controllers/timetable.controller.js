import { validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { createAuditLog } from '../utils/audit.util.js';

/**
 * Get timetable entries
 * Public for students, filtered by department/semester/section
 * Returns data formatted for FullCalendar
 * 
 * Query params:
 * - department: Department enum value (e.g., CSE, MECH)
 * - semester: Semester enum value (e.g., SEM_3)
 * - section: Section letter (e.g., "C")
 */
export const getTimetable = async (req, res) => {
  try {
    const { department, semester, section } = req.query;

    // Build filter based on query params
    const where = {};
    if (department) where.department = department;
    if (semester) where.semester = semester;
    if (section) where.section = section;

    // Fetch timetable entries with subject details
    const timetableEntries = await prisma.timetable.findMany({
      where,
      include: {
        subject: {
          select: {
            code: true,
            name: true,
            faculty: true,
            category: true,
            credits: true
          }
        }
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Transform data for FullCalendar format
    // Each entry becomes an event with daysOfWeek, startTime, endTime
    const events = timetableEntries.map(entry => {
      const { subject, dayOfWeek, startTime, endTime, room, isBreak } = entry;
      
      // Skip breaks or create special break events
      if (isBreak) {
        return {
          title: '🍽️ BREAK',
          daysOfWeek: [dayOfWeek],
          startTime,
          endTime,
          display: 'background',
          backgroundColor: '#f3f4f6',
          borderColor: '#d1d5db',
          extendedProps: {
            dayOfWeek: dayOfWeek,
            isBreak: true
          }
        };
      }

      return {
        title: `${subject.name} • ${subject.faculty}${room ? ` • Room ${room}` : ''}`,
        daysOfWeek: [dayOfWeek], // FullCalendar recurring event
        startTime, // "08:30"
        endTime,   // "09:20"
        extendedProps: {
          dayOfWeek: dayOfWeek, // Include for card-based view
          section: entry.section, // Include section for client-side filtering
          subjectCode: subject.code,
          room: room || 'TBA',
          subjectName: subject.name,
          faculty: subject.faculty,
          category: subject.category,
          credits: subject.credits,
          timetableId: entry.id
        }
      };
    });

    res.json({
      success: true,
      data: events,
      filters: { department, semester, section }
    });
  } catch (error) {
    console.error('Get timetable error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch timetable',
      message: error.message 
    });
  }
};

/**
 * Get all subjects (for staff to select when creating timetable)
 * Staff only
 */
export const getSubjects = async (req, res) => {
  try {
    const { department, semester } = req.query;

    const where = { isActive: true };
    if (department) where.department = department;
    if (semester) where.semester = semester;

    const subjects = await prisma.subject.findMany({
      where,
      orderBy: [
        { code: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: subjects
    });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch subjects' 
    });
  }
};

/**
 * Create a new subject
 * Staff only (HOD, ADMIN, FACULTY)
 */
export const createSubject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      code,
      name,
      faculty,
      room,
      category,
      credits,
      department,
      semester,
      section
    } = req.body;

    // Check if subject code already exists
    const existingSubject = await prisma.subject.findUnique({
      where: { code }
    });

    if (existingSubject) {
      return res.status(400).json({
        success: false,
        error: 'Subject code already exists'
      });
    }

    const subject = await prisma.subject.create({
      data: {
        code,
        name,
        faculty,
        room,
        category,
        credits: parseInt(credits) || 0,
        department,
        semester,
        section
      }
    });

    // Create audit log
    await createAuditLog(
      req.user.id,
      'SUBJECT_CREATE',
      'SUBJECT',
      subject.id.toString(),
      { code, name, department, semester },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: subject
    });
  } catch (error) {
    console.error('Create subject error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create subject',
      message: error.message 
    });
  }
};

/**
 * Create or update timetable entry
 * Staff only (HOD, ADMIN, FACULTY)
 */
export const createTimetableEntry = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      dayOfWeek,
      startTime,
      endTime,
      subjectId,
      department,
      semester,
      section,
      slotNumber,
      isBreak
    } = req.body;

    // Validate dayOfWeek (1-6 for Mon-Sat)
    if (dayOfWeek < 1 || dayOfWeek > 6) {
      return res.status(400).json({
        success: false,
        error: 'dayOfWeek must be between 1 (Monday) and 6 (Saturday)'
      });
    }

    // Validate time format (HH:mm)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({
        success: false,
        error: 'Time must be in HH:mm format (e.g., "08:30")'
      });
    }

    // Check if subject exists (if not a break)
    if (!isBreak && subjectId) {
      const subject = await prisma.subject.findUnique({
        where: { id: parseInt(subjectId) }
      });

      if (!subject) {
        return res.status(404).json({
          success: false,
          error: 'Subject not found'
        });
      }
    }

    // Check for overlapping slots
    const overlapping = await prisma.timetable.findFirst({
      where: {
        dayOfWeek: parseInt(dayOfWeek),
        department,
        semester,
        section,
        OR: [
          {
            AND: [
              { startTime: { lte: startTime } },
              { endTime: { gt: startTime } }
            ]
          },
          {
            AND: [
              { startTime: { lt: endTime } },
              { endTime: { gte: endTime } }
            ]
          }
        ]
      }
    });

    if (overlapping) {
      return res.status(400).json({
        success: false,
        error: 'Time slot overlaps with existing entry',
        overlapping: {
          id: overlapping.id,
          time: `${overlapping.startTime} - ${overlapping.endTime}`
        }
      });
    }

    // Create timetable entry
    const timetableEntry = await prisma.timetable.create({
      data: {
        dayOfWeek: parseInt(dayOfWeek),
        startTime,
        endTime,
        subjectId: subjectId ? parseInt(subjectId) : null,
        department,
        semester,
        section,
        slotNumber: slotNumber ? parseInt(slotNumber) : null,
        isBreak: isBreak || false
      },
      include: {
        subject: true
      }
    });

    // Create audit log
    await createAuditLog(
      req.user.id,
      'TIMETABLE_CREATE',
      'TIMETABLE',
      timetableEntry.id.toString(),
      { dayOfWeek, startTime, endTime, department, semester, section },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Timetable entry created successfully',
      data: timetableEntry
    });
  } catch (error) {
    console.error('Create timetable entry error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create timetable entry',
      message: error.message 
    });
  }
};

/**
 * Update timetable entry
 * Staff only
 */
export const updateTimetableEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updateData = {};
    const allowedFields = [
      'dayOfWeek', 'startTime', 'endTime', 'subjectId', 
      'slotNumber', 'isBreak'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // Convert numeric strings to integers
    if (updateData.dayOfWeek) updateData.dayOfWeek = parseInt(updateData.dayOfWeek);
    if (updateData.subjectId) updateData.subjectId = parseInt(updateData.subjectId);
    if (updateData.slotNumber) updateData.slotNumber = parseInt(updateData.slotNumber);

    const timetableEntry = await prisma.timetable.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        subject: true
      }
    });

    // Create audit log
    await createAuditLog(
      req.user.id,
      'TIMETABLE_UPDATE',
      'TIMETABLE',
      id,
      updateData,
      req
    );

    res.json({
      success: true,
      message: 'Timetable entry updated successfully',
      data: timetableEntry
    });
  } catch (error) {
    console.error('Update timetable entry error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update timetable entry',
      message: error.message 
    });
  }
};

/**
 * Delete timetable entry
 * Staff only
 */
export const deleteTimetableEntry = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.timetable.delete({
      where: { id: parseInt(id) }
    });

    // Create audit log
    await createAuditLog(
      req.user.id,
      'TIMETABLE_DELETE',
      'TIMETABLE',
      id,
      {},
      req
    );

    res.json({
      success: true,
      message: 'Timetable entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete timetable entry error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to delete timetable entry',
      message: error.message 
    });
  }
};

/**
 * Bulk create timetable entries
 * Useful for importing entire timetable at once
 * Staff only
 */
export const bulkCreateTimetable = async (req, res) => {
  try {
    const { entries } = req.body;

    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'entries must be a non-empty array'
      });
    }

    // Validate each entry has required fields
    const requiredFields = ['dayOfWeek', 'startTime', 'endTime', 'subjectId', 'department', 'semester'];
    for (const entry of entries) {
      for (const field of requiredFields) {
        if (!entry[field]) {
          return res.status(400).json({
            success: false,
            error: `Missing required field: ${field} in one of the entries`
          });
        }
      }
    }

    // Create all entries
    const created = await prisma.timetable.createMany({
      data: entries.map(entry => ({
        dayOfWeek: parseInt(entry.dayOfWeek),
        startTime: entry.startTime,
        endTime: entry.endTime,
        subjectId: parseInt(entry.subjectId),
        department: entry.department,
        semester: entry.semester,
        section: entry.section || null,
        slotNumber: entry.slotNumber ? parseInt(entry.slotNumber) : null,
        isBreak: entry.isBreak || false
      })),
      skipDuplicates: true
    });

    // Create audit log
    await createAuditLog(
      req.user.id,
      'TIMETABLE_BULK_CREATE',
      'TIMETABLE',
      null,
      { count: created.count },
      req
    );

    res.status(201).json({
      success: true,
      message: `Successfully created ${created.count} timetable entries`,
      count: created.count
    });
  } catch (error) {
    console.error('Bulk create timetable error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to bulk create timetable entries',
      message: error.message 
    });
  }
};

import prisma from '../config/database.js';
import { createAuditLog } from '../utils/audit.util.js';
import path from 'path';
import fs from 'fs';

/**
 * Get all materials (filtered by department, semester, subject, category)
 * Students see only their dept/semester
 * Staff can filter by any dept/semester
 */
export const getMaterials = async (req, res) => {
  try {
    const { department, semester, subject, category } = req.query;
    const user = req.user;

    const where = { isActive: true };

    // Students see only their dept/semester
    if (user.userType === 'student') {
      where.department = user.department;
      where.semester = user.semester;
    } else {
      // Staff can filter
      if (department) where.department = department;
      if (semester) where.semester = semester;
    }

    if (subject) where.subject = { contains: subject, mode: 'insensitive' };
    if (category) where.category = category;

    const materials = await prisma.studyMaterial.findMany({
      where,
      include: {
        uploadedBy: {
          select: {
            name: true,
            email: true,
            designation: true
          }
        }
      },
      orderBy: { uploadedAt: 'desc' }
    });

    res.json({
      success: true,
      data: materials
    });
  } catch (error) {
    console.error('Get materials error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch materials' 
    });
  }
};

/**
 * Get single material by ID
 */
export const getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;

    const material = await prisma.studyMaterial.findUnique({
      where: { id },
      include: {
        uploadedBy: {
          select: {
            name: true,
            email: true,
            designation: true
          }
        }
      }
    });

    if (!material) {
      return res.status(404).json({ 
        success: false,
        error: 'Material not found' 
      });
    }

    res.json({
      success: true,
      data: material
    });
  } catch (error) {
    console.error('Get material by ID error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch material' 
    });
  }
};

/**
 * Upload material (staff only)
 * Requires: title, department, semester, subject
 * Optional: description, category
 */
export const uploadMaterial = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: 'No file uploaded' 
      });
    }

    const { title, description, department, semester, subject, category } = req.body;

    // Validate required fields
    if (!title || !department || !semester || !subject) {
      // Delete uploaded file if validation fails
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ 
        success: false,
        error: 'Title, department, semester, and subject are required' 
      });
    }

    const material = await prisma.studyMaterial.create({
      data: {
        title,
        description: description || null,
        department,
        semester,
        subject,
        category: category || 'NOTES',
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileType: path.extname(req.file.originalname),
        fileSize: req.file.size,
        uploadedById: req.user.id
      }
    });

    await createAuditLog(
      req.user.id,
      'MATERIAL_UPLOADED',
      'STUDY_MATERIAL',
      material.id,
      { title, subject, department, semester },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Material uploaded successfully',
      data: material
    });
  } catch (error) {
    console.error('Upload material error:', error);
    
    // Delete uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Failed to upload material' 
    });
  }
};

/**
 * Download material (increment download counter)
 */
export const downloadMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    const material = await prisma.studyMaterial.findUnique({
      where: { id }
    });

    if (!material) {
      return res.status(404).json({ 
        success: false,
        error: 'Material not found' 
      });
    }

    if (!material.isActive) {
      return res.status(410).json({ 
        success: false,
        error: 'Material is no longer available' 
      });
    }

    // Check if file exists
    if (!fs.existsSync(material.filePath)) {
      return res.status(404).json({ 
        success: false,
        error: 'File not found on server' 
      });
    }

    // Increment download counter
    await prisma.studyMaterial.update({
      where: { id },
      data: { downloads: { increment: 1 } }
    });

    // Send file
    res.download(material.filePath, material.fileName, (err) => {
      if (err) {
        console.error('Download error:', err);
        if (!res.headersSent) {
          res.status(500).json({ 
            success: false,
            error: 'Failed to download file' 
          });
        }
      }
    });
  } catch (error) {
    console.error('Download material error:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false,
        error: 'Failed to download material' 
      });
    }
  }
};

/**
 * Delete material (staff only - uploader or admin)
 */
export const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    const material = await prisma.studyMaterial.findUnique({
      where: { id }
    });

    if (!material) {
      return res.status(404).json({ 
        success: false,
        error: 'Material not found' 
      });
    }

    // Check if user is the uploader or admin
    if (material.uploadedById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: 'Not authorized to delete this material' 
      });
    }

    // Soft delete
    await prisma.studyMaterial.update({
      where: { id },
      data: { isActive: false }
    });

    // Optionally delete file from disk (commented out for safety)
    // if (fs.existsSync(material.filePath)) {
    //   fs.unlinkSync(material.filePath);
    // }

    await createAuditLog(
      req.user.id,
      'MATERIAL_DELETED',
      'STUDY_MATERIAL',
      id,
      { title: material.title, subject: material.subject },
      req
    );

    res.json({
      success: true,
      message: 'Material deleted successfully'
    });
  } catch (error) {
    console.error('Delete material error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to delete material' 
    });
  }
};

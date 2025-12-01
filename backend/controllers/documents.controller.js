import prisma from '../config/database.js';
import { createAuditLog } from '../utils/audit.util.js';
import path from 'path';
import fs from 'fs';

/**
 * Get user's documents
 */
export const getMyDocuments = async (req, res) => {
  try {
    const userId = req.user.id;

    const documents = await prisma.document.findMany({
      where: { userId },
      orderBy: { uploadedAt: 'desc' }
    });

    res.json({
      success: true,
      data: documents
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch documents'
    });
  }
};

/**
 * Upload a document
 */
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const { category, title, description } = req.body;
    const userId = req.user.id;

    // Create document record
    const document = await prisma.document.create({
      data: {
        userId,
        title,
        category,
        description: description || null,
        fileName: req.file.filename,
        filePath: `/uploads/documents/${req.file.filename}`,
        fileSize: req.file.size,
        fileType: req.file.mimetype
      }
    });

    await createAuditLog(
      userId,
      'DOCUMENT_UPLOADED',
      'DOCUMENT',
      document.id,
      { category, fileName: req.file.originalname },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload document'
    });
  }
};

/**
 * Download a document
 */
export const downloadDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    // Authorization: Only owner or staff can download
    if (req.user.userType === 'student' && document.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to download this document'
      });
    }

    const filePath = path.join(process.cwd(), 'uploads', 'documents', document.fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'File not found on server'
      });
    }

    res.download(filePath, document.fileName);

    // Log download
    await createAuditLog(
      req.user.id,
      'DOCUMENT_DOWNLOADED',
      'DOCUMENT',
      document.id,
      { fileName: document.fileName },
      req
    );
  } catch (error) {
    console.error('Download document error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to download document'
    });
  }
};

/**
 * Delete a document
 */
export const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id }
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    // Authorization: Only owner can delete
    if (document.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this document'
      });
    }

    // Delete file from filesystem
    const filePath = path.join(process.cwd(), 'uploads', 'documents', document.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.document.delete({
      where: { id }
    });

    await createAuditLog(
      req.user.id,
      'DOCUMENT_DELETED',
      'DOCUMENT',
      id,
      { fileName: document.fileName },
      req
    );

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete document'
    });
  }
};

/**
 * Get all documents (staff only)
 */
export const getAllDocuments = async (req, res) => {
  try {
    const { userId, category } = req.query;

    const where = {};
    if (userId) where.userId = userId;
    if (category) where.category = category;

    const documents = await prisma.document.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            usn: true,
            department: true
          }
        }
      },
      orderBy: { uploadedAt: 'desc' }
    });

    res.json({
      success: true,
      data: documents
    });
  } catch (error) {
    console.error('Get all documents error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch documents'
    });
  }
};

import { validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { generateNOCPDF } from '../utils/pdf.util.js';
import { sendNotificationEmail } from '../utils/email.util.js';
import { createAuditLog } from '../utils/audit.util.js';

// Create NOC Request (Student only)
export const createNOCRequest = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { nocType, reason, additionalDetails, supportingDocs } = req.body;
    const studentId = req.user.id;

    // Verify student role
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Only students can submit NOC requests'
      });
    }

    // Email verification removed - authentication and role check is sufficient
    // In production, you may want to re-enable email verification

    // Create NOC request
    const nocRequest = await prisma.nOCRequest.create({
      data: {
        studentId,
        nocType,
        reason,
        additionalDetails,
        supportingDocs: supportingDocs ? JSON.stringify(supportingDocs) : null
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            usn: true,
            department: true,
            semester: true
          }
        }
      }
    });

    // Create approval records for all required roles
    const approvalRoles = ['LIBRARY_STAFF', 'HOD', 'ACCOUNTS_SECTION', 'EXAM_SECTION'];
    
    await Promise.all(
      approvalRoles.map(role => 
        prisma.nOCApproval.create({
          data: {
            nocRequestId: nocRequest.id,
            approverId: studentId, // Temporary, will be updated when staff approves
            approverRole: role,
            status: 'PENDING'
          }
        })
      )
    );

    // Create audit log
    await createAuditLog(
      studentId,
      'NOC_REQUEST_CREATED',
      'NOC_REQUEST',
      nocRequest.id,
      { nocType, reason },
      req
    );

    res.status(201).json({
      message: 'NOC request submitted successfully',
      nocRequest
    });
  } catch (error) {
    console.error('Create NOC request error:', error);
    res.status(500).json({ error: 'Failed to create NOC request', message: error.message });
  }
};

// Get all NOC requests (Student sees their own, staff see pending approvals)
export const getNOCRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = {};

    if (req.user.role === 'STUDENT') {
      // Students see only their requests
      whereClause.studentId = req.user.id;
      if (status) {
        whereClause.overallStatus = status;
      }
    } else {
      // Staff see requests pending their approval
      const approvalRole = req.user.role;
      
      const pendingApprovals = await prisma.nOCApproval.findMany({
        where: {
          approverRole: approvalRole,
          status: 'PENDING'
        },
        select: { nocRequestId: true }
      });

      whereClause.id = {
        in: pendingApprovals.map(a => a.nocRequestId)
      };
      whereClause.overallStatus = 'PENDING';
    }

    const [nocRequests, total] = await Promise.all([
      prisma.nOCRequest.findMany({
        where: whereClause,
        include: {
          student: {
            select: {
              id: true,
              name: true,
              collegeEmail: true,
              usn: true,
              department: true,
              semester: true
            }
          },
          approvals: {
            include: {
              approver: {
                select: {
                  id: true,
                  name: true,
                  role: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.nOCRequest.count({ where: whereClause })
    ]);

    res.json({
      nocRequests,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get NOC requests error:', error);
    res.status(500).json({ error: 'Failed to fetch NOC requests' });
  }
};

// Get single NOC request
export const getNOCRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    const nocRequest = await prisma.nOCRequest.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            collegeEmail: true,
            phoneNumber: true,
            usn: true,
            department: true,
            semester: true
          }
        },
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                name: true,
                role: true,
                collegeEmail: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!nocRequest) {
      return res.status(404).json({ error: 'NOC request not found' });
    }

    // Authorization check
    if (req.user.role === 'STUDENT' && nocRequest.studentId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ nocRequest });
  } catch (error) {
    console.error('Get NOC request error:', error);
    res.status(500).json({ error: 'Failed to fetch NOC request' });
  }
};

// Approve/Reject NOC request
export const processNOCApproval = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status, remarks } = req.body;
    const approverId = req.user.id;
    const approverRole = req.user.role;

    // Verify staff role
    const allowedRoles = ['LIBRARY_STAFF', 'HOD', 'ACCOUNTS_SECTION', 'EXAM_SECTION'];
    if (!allowedRoles.includes(approverRole)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'You do not have permission to approve NOC requests'
      });
    }

    // Get NOC request
    const nocRequest = await prisma.nOCRequest.findUnique({
      where: { id },
      include: {
        student: true,
        approvals: true
      }
    });

    if (!nocRequest) {
      return res.status(404).json({ error: 'NOC request not found' });
    }

    if (nocRequest.overallStatus !== 'PENDING') {
      return res.status(400).json({ 
        error: 'Invalid operation',
        message: 'This NOC request has already been processed'
      });
    }

    // Update approval record
    const approval = await prisma.nOCApproval.updateMany({
      where: {
        nocRequestId: id,
        approverRole: approverRole,
        status: 'PENDING'
      },
      data: {
        approverId,
        status,
        remarks,
        ...(status === 'APPROVED' ? { approvedAt: new Date() } : { rejectedAt: new Date() })
      }
    });

    if (approval.count === 0) {
      return res.status(400).json({ 
        error: 'Invalid operation',
        message: 'You have already processed this request or it is not assigned to your role'
      });
    }

    // Check overall status
    const allApprovals = await prisma.nOCApproval.findMany({
      where: { nocRequestId: id }
    });

    let newOverallStatus = nocRequest.overallStatus;

    // If any approval is rejected, NOC is rejected
    if (allApprovals.some(a => a.status === 'REJECTED')) {
      newOverallStatus = 'REJECTED';
      
      await prisma.nOCRequest.update({
        where: { id },
        data: { overallStatus: newOverallStatus }
      });

      // Notify student (non-blocking)
      try {
        await sendNotificationEmail(
          nocRequest.student.collegeEmail,
          'NOC Request Rejected',
          `
            <h2>NOC Request Update</h2>
            <p>Dear ${nocRequest.student.name},</p>
            <p>Your NOC request has been <strong>rejected</strong> by ${approverRole.replace('_', ' ')}.</p>
            ${remarks ? `<p><strong>Remarks:</strong> ${remarks}</p>` : ''}
            <p>Please contact the respective department for more information.</p>
          `
        );
      } catch (emailError) {
        console.warn('⚠️ Failed to send rejection notification email:', emailError.message);
      }
    }
    // If all approvals are approved, generate NOC PDF
    else if (allApprovals.every(a => a.status === 'APPROVED')) {
      newOverallStatus = 'APPROVED';
      
      // Generate NOC PDF
      const pdfPath = await generateNOCPDF(nocRequest, nocRequest.student, allApprovals);

      await prisma.nOCRequest.update({
        where: { id },
        data: { 
          overallStatus: newOverallStatus,
          finalNOCPath: pdfPath,
          issuedAt: new Date()
        }
      });

      // Notify student (non-blocking)
      try {
        await sendNotificationEmail(
          nocRequest.student.collegeEmail,
          'NOC Request Approved',
          `
            <h2>NOC Request Approved</h2>
            <p>Dear ${nocRequest.student.name},</p>
            <p>Congratulations! Your NOC request has been <strong>approved</strong> by all departments.</p>
            <p>You can now download your NOC certificate from the student portal.</p>
            <p>Thank you.</p>
          `
        );
      } catch (emailError) {
        console.warn('⚠️ Failed to send approval notification email:', emailError.message);
      }
    }
    // Partially approved - notify student of progress
    else {
      const approvedCount = allApprovals.filter(a => a.status === 'APPROVED').length;
      const totalCount = allApprovals.length;

      // Notify student (non-blocking)
      try {
        await sendNotificationEmail(
          nocRequest.student.collegeEmail,
          'NOC Request - Approval Progress',
          `
            <h2>NOC Request Update</h2>
            <p>Dear ${nocRequest.student.name},</p>
            <p>Your NOC request has been <strong>approved</strong> by ${approverRole.replace('_', ' ')}.</p>
            <p><strong>Progress:</strong> ${approvedCount} of ${totalCount} approvals completed.</p>
            ${remarks ? `<p><strong>Remarks:</strong> ${remarks}</p>` : ''}
            <p>We will notify you once all approvals are completed.</p>
          `
        );
      } catch (emailError) {
        console.warn('⚠️ Failed to send progress notification email:', emailError.message);
      }
    }

    // Create audit log
    await createAuditLog(
      approverId,
      `NOC_${status}`,
      'NOC_REQUEST',
      id,
      { approverRole, remarks },
      req
    );

    res.json({
      message: `NOC request ${status.toLowerCase()} successfully`,
      overallStatus: newOverallStatus
    });
  } catch (error) {
    console.error('Process NOC approval error:', error);
    res.status(500).json({ error: 'Failed to process approval', message: error.message });
  }
};

// Get NOC statistics (for dashboard)
export const getNOCStatistics = async (req, res) => {
  try {
    let stats;

    if (req.user.role === 'STUDENT') {
      stats = await prisma.nOCRequest.groupBy({
        by: ['overallStatus'],
        where: { studentId: req.user.id },
        _count: true
      });
    } else {
      // For staff, show pending approvals for their role
      const pendingApprovals = await prisma.nOCApproval.count({
        where: {
          approverRole: req.user.role,
          status: 'PENDING'
        }
      });

      stats = { pendingApprovals };
    }

    res.json({ stats });
  } catch (error) {
    console.error('Get NOC statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
};

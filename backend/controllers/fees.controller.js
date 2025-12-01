import prisma from '../config/database.js';
import { createAuditLog } from '../utils/audit.util.js';
import { generateFeeReceipt } from '../utils/pdf.util.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Get fee structure for user's department and semester
 */
export const getFeeStructure = async (req, res) => {
  try {
    const user = req.user;
    let department, semester;

    // Students: use their own dept/semester
    // Staff: get from query params
    if (user.userType === 'student') {
      department = user.department;
      semester = user.semester;
    } else {
      department = req.query.department;
      semester = req.query.semester;
    }

    if (!department || !semester) {
      return res.status(400).json({
        success: false,
        error: 'Department and semester are required'
      });
    }

    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;

    const feeStructure = await prisma.feeStructure.findFirst({
      where: {
        department,
        semester,
        academicYear
      }
    });

    if (!feeStructure) {
      return res.status(404).json({
        success: false,
        error: 'Fee structure not found for this department and semester'
      });
    }

    res.json({
      success: true,
      data: feeStructure
    });
  } catch (error) {
    console.error('Get fee structure error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch fee structure'
    });
  }
};

/**
 * Get pending fees for a student
 */
export const getPendingFees = async (req, res) => {
  try {
    const userId = req.user.userType === 'student' ? req.user.id : req.query.userId;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        department: true,
        semester: true,
        name: true,
        usn: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get fee structure
    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;

    const feeStructure = await prisma.feeStructure.findFirst({
      where: {
        department: user.department,
        semester: user.semester,
        academicYear
      }
    });

    if (!feeStructure) {
      return res.json({
        success: true,
        data: {
          totalFee: 0,
          paidAmount: 0,
          pendingAmount: 0,
          breakdown: []
        }
      });
    }

    // Get all completed transactions
    const completedTransactions = await prisma.feeTransaction.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        academicYear
      }
    });

    const paidAmount = completedTransactions.reduce(
      (sum, txn) => sum + parseFloat(txn.amountPaid),
      0
    );

    const totalFee = parseFloat(feeStructure.totalFee);
    const pendingAmount = totalFee - paidAmount;

    res.json({
      success: true,
      data: {
        totalFee,
        paidAmount,
        pendingAmount,
        breakdown: {
          tuitionFee: parseFloat(feeStructure.tuitionFee),
          examFee: parseFloat(feeStructure.examFee),
          libraryFee: parseFloat(feeStructure.libraryFee),
          otherFees: parseFloat(feeStructure.otherFees)
        },
        academicYear,
        user: {
          name: user.name,
          usn: user.usn,
          department: user.department,
          semester: user.semester
        }
      }
    });
  } catch (error) {
    console.error('Get pending fees error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pending fees'
    });
  }
};

/**
 * Get transaction history for a student
 */
export const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user.userType === 'student' ? req.user.id : req.query.userId;
    const { page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transactions, total] = await Promise.all([
      prisma.feeTransaction.findMany({
        where: { userId },
        include: {
          verifiedBy: {
            select: {
              name: true,
              designation: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.feeTransaction.count({ where: { userId } })
    ]);

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get transaction history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transaction history'
    });
  }
};

/**
 * Record payment (staff only)
 */
export const recordPayment = async (req, res) => {
  try {
    const {
      userId,
      amountPaid,
      paymentMode,
      feeCategory,
      transactionId,
      remarks
    } = req.body;

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        department: true,
        semester: true,
        usn: true,
        name: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create transaction
    const transaction = await prisma.feeTransaction.create({
      data: {
        userId,
        amountPaid: parseFloat(amountPaid),
        paymentMode,
        status: 'COMPLETED',
        feeCategory,
        academicYear,
        semester: user.semester,
        transactionId: transactionId || null,
        receiptNumber,
        remarks: remarks || null,
        paidAt: new Date(),
        verifiedById: req.user.id
      },
      include: {
        user: {
          select: {
            name: true,
            usn: true,
            department: true,
            semester: true,
            email: true
          }
        },
        verifiedBy: {
          select: {
            name: true,
            designation: true
          }
        }
      }
    });

    await createAuditLog(
      req.user.id,
      'PAYMENT_RECORDED',
      'FEE_TRANSACTION',
      transaction.id,
      { 
        amount: amountPaid, 
        studentUSN: user.usn,
        receiptNumber 
      },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: transaction
    });
  } catch (error) {
    console.error('Record payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to record payment'
    });
  }
};

/**
 * Get receipt (generate PDF)
 */
export const getReceipt = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await prisma.feeTransaction.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            usn: true,
            department: true,
            semester: true,
            email: true
          }
        },
        verifiedBy: {
          select: {
            name: true,
            designation: true
          }
        }
      }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }

    // Check authorization
    if (req.user.userType === 'student' && transaction.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this receipt'
      });
    }

    // Generate PDF receipt
    const pdfBuffer = await generateFeeReceipt(transaction);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${transaction.receiptNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Get receipt error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate receipt'
    });
  }
};

/**
 * Submit payment with screenshot (Student)
 */
export const submitPayment = async (req, res) => {
  try {
    const {
      amountPaid,
      paymentMode,
      feeCategory,
      upiTransactionId,
      remarks
    } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Payment screenshot is required'
      });
    }

    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;

    // Create transaction with pending verification
    const transaction = await prisma.feeTransaction.create({
      data: {
        userId: req.user.id,
        amountPaid: parseFloat(amountPaid),
        paymentMode,
        status: 'PENDING',
        verificationStatus: 'PENDING',
        feeCategory,
        academicYear,
        semester: req.user.semester,
        upiTransactionId: upiTransactionId || null,
        paymentScreenshot: req.file.path,
        remarks: remarks || null
      },
      include: {
        user: {
          select: {
            name: true,
            usn: true,
            department: true,
            semester: true,
            email: true
          }
        }
      }
    });

    await createAuditLog(
      req.user.id,
      'PAYMENT_SUBMITTED',
      'FEE_TRANSACTION',
      transaction.id,
      { 
        amount: amountPaid,
        upiTransactionId
      },
      req
    );

    res.status(201).json({
      success: true,
      message: 'Payment submitted successfully. Awaiting verification.',
      data: transaction
    });
  } catch (error) {
    console.error('Submit payment error:', error);
    
    // Delete uploaded file if transaction creation failed
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Failed to delete file:', err);
      }
    }

    res.status(500).json({
      success: false,
      error: 'Failed to submit payment'
    });
  }
};

/**
 * Get pending verification payments (Staff - Accounts Section)
 */
export const getPendingVerifications = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transactions, total] = await Promise.all([
      prisma.feeTransaction.findMany({
        where: {
          verificationStatus: 'PENDING',
          paymentScreenshot: { not: null }
        },
        include: {
          user: {
            select: {
              name: true,
              usn: true,
              department: true,
              semester: true,
              email: true,
              phoneNumber: true
            }
          }
        },
        orderBy: { createdAt: 'asc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.feeTransaction.count({
        where: {
          verificationStatus: 'PENDING',
          paymentScreenshot: { not: null }
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get pending verifications error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pending verifications'
    });
  }
};

/**
 * Verify or reject payment (Staff - Accounts Section)
 */
export const verifyPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, verificationRemarks } = req.body; // action: 'VERIFIED' or 'REJECTED'

    if (!['VERIFIED', 'REJECTED'].includes(action)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid action. Must be VERIFIED or REJECTED'
      });
    }

    const transaction = await prisma.feeTransaction.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            usn: true,
            email: true
          }
        }
      }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }

    if (transaction.verificationStatus !== 'PENDING') {
      return res.status(400).json({
        success: false,
        error: 'Transaction has already been processed'
      });
    }

    // Update transaction
    const updateData = {
      verificationStatus: action,
      verificationRemarks: verificationRemarks || null,
      verifiedById: req.user.id,
      verifiedAt: new Date()
    };

    if (action === 'VERIFIED') {
      // Generate receipt number and mark as completed
      const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      updateData.status = 'COMPLETED';
      updateData.receiptNumber = receiptNumber;
      updateData.paidAt = new Date();
    } else {
      // Mark as failed if rejected
      updateData.status = 'FAILED';
    }

    const updatedTransaction = await prisma.feeTransaction.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            name: true,
            usn: true,
            department: true,
            semester: true,
            email: true
          }
        },
        verifiedBy: {
          select: {
            name: true,
            designation: true
          }
        }
      }
    });

    await createAuditLog(
      req.user.id,
      `PAYMENT_${action}`,
      'FEE_TRANSACTION',
      transaction.id,
      {
        studentUSN: transaction.user.usn,
        amount: transaction.amountPaid,
        verificationRemarks
      },
      req
    );

    res.json({
      success: true,
      message: `Payment ${action.toLowerCase()} successfully`,
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to verify payment'
    });
  }
};

/**
 * Get payment screenshot
 */
export const getPaymentScreenshot = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await prisma.feeTransaction.findUnique({
      where: { id },
      select: {
        paymentScreenshot: true,
        userId: true
      }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }

    if (!transaction.paymentScreenshot) {
      return res.status(404).json({
        success: false,
        error: 'No screenshot found for this transaction'
      });
    }

    // Check authorization (student can view their own, staff can view all)
    if (req.user.userType === 'student' && transaction.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this screenshot'
      });
    }

    const screenshotPath = path.resolve(transaction.paymentScreenshot);

    if (!fs.existsSync(screenshotPath)) {
      return res.status(404).json({
        success: false,
        error: 'Screenshot file not found'
      });
    }

    res.sendFile(screenshotPath);
  } catch (error) {
    console.error('Get payment screenshot error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch screenshot'
    });
  }
};

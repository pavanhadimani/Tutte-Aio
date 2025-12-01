import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import { enrichUserWithCurrentSemester } from '../utils/usn.util.js';

export const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header or cookie
    let token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;
    
    // Check if this is a staff token (starts with 'staff_')
    if (typeof userId === 'string' && userId.startsWith('staff_')) {
      const staffId = userId.replace('staff_', '');
      
      const staff = await prisma.staff.findUnique({
        where: { id: staffId },
        select: {
          id: true,
          staffId: true,
          collegeEmail: true,
          name: true,
          role: true,
          department: true,
          designation: true,
          phoneNumber: true,
          isEmailVerified: true,
          isPhoneVerified: true,
          isActive: true
        }
      });

      if (!staff) {
        return res.status(401).json({ error: 'Staff not found' });
      }

      if (!staff.isActive) {
        return res.status(403).json({ error: 'Account is inactive' });
      }

      // Attach staff to request with userType
      req.user = {
        ...staff,
        userType: 'staff'
      };
      return next();
    }
    
    // Otherwise, it's a student token
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        collegeEmail: true,
        name: true,
        usn: true,
        phoneNumber: true,
        department: true,
        semester: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        isActive: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is inactive' });
    }

    // Enrich student data with current semester calculated from USN
    const enrichedUser = enrichUserWithCurrentSemester(user);

    // Attach user to request with userType and role
    req.user = {
      ...enrichedUser,
      role: 'STUDENT',
      userType: 'student'
    };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: `This action requires one of these roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};

export const requireEmailVerification = (req, res, next) => {
  if (!req.user.isEmailVerified) {
    return res.status(403).json({ 
      error: 'Email verification required',
      message: 'Please verify your college email to access this feature'
    });
  }
  next();
};

export const requirePhoneVerification = (req, res, next) => {
  if (!req.user.isPhoneVerified) {
    return res.status(403).json({ 
      error: 'Phone verification required',
      message: 'Please verify your phone number to access this feature'
    });
  }
  next();
};

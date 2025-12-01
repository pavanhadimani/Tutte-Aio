import { validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { generateOTP, sendOTPEmail } from '../utils/email.util.js';
import { generateToken } from '../utils/jwt.util.js';
import { createAuditLog } from '../utils/audit.util.js';
import { enrichUserWithCurrentSemester } from '../utils/usn.util.js';

// Register User (Students only)
export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { collegeEmail, phoneNumber, name, usn, department, semester } = req.body;

    // Validate required fields for student registration
    if (!usn || !department || !semester) {
      return res.status(400).json({
        error: 'Missing student details',
        message: 'USN, department, and semester are required for student registration'
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { collegeEmail },
          { phoneNumber },
          { usn }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'User already exists',
        message: 'A user with this email, phone number, or USN already exists'
      });
    }

    // Create student user
    const user = await prisma.user.create({
      data: {
        collegeEmail,
        phoneNumber,
        name,
        usn,
        department,
        semester
      },
      select: {
        id: true,
        collegeEmail: true,
        name: true,
        phoneNumber: true,
        usn: true,
        department: true,
        semester: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        createdAt: true
      }
    });

    // Generate and send OTP for email verification
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 10) * 60000);

    await prisma.oTP.create({
      data: {
        userId: user.id,
        otpCode,
        purpose: 'EMAIL_VERIFICATION',
        expiresAt
      }
    });

    // Try to send OTP email, but don't fail registration if email fails
    try {
      await sendOTPEmail(collegeEmail, otpCode, 'EMAIL_VERIFICATION');
      console.log(`✅ Registration OTP sent to ${collegeEmail}: ${otpCode}`);
    } catch (emailError) {
      console.error('⚠️ Failed to send OTP email:', emailError.message);
      console.log(`📧 OTP for ${collegeEmail}: ${otpCode} (Email sending failed, but registration successful)`);
    }

    // Create audit log
    await createAuditLog(user.id, 'USER_REGISTER', 'USER', user.id, { department, semester }, req);

    res.status(201).json({
      message: 'Registration successful. Please proceed to login.',
      user: {
        ...user,
        role: 'STUDENT',
        userType: 'student'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed', message: error.message });
  }
};

// Staff Login with Password
export const staffLogin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { collegeEmail, password } = req.body;
    
    console.log('🔐 Staff login attempt:', collegeEmail);

    // Check if staff exists
    const staff = await prisma.staff.findUnique({
      where: { collegeEmail }
    });

    if (!staff) {
      console.log('❌ Staff not found:', collegeEmail);
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password'
      });
    }
    
    console.log('✅ Staff found:', staff.name, staff.staffId);

    if (!staff.isActive) {
      return res.status(403).json({ 
        error: 'Account inactive',
        message: 'Your account has been deactivated. Please contact administration.'
      });
    }

    // Verify password
    const bcrypt = (await import('bcrypt')).default;
    console.log('🔑 Comparing password...');
    const isPasswordValid = await bcrypt.compare(password, staff.password);
    console.log('Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Invalid password for:', collegeEmail);
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password'
      });
    }
    
    console.log('✅ Password verified successfully');

    // Update last login
    await prisma.staff.update({
      where: { id: staff.id },
      data: { lastLoginAt: new Date() }
    });

    // Generate JWT token with staff prefix
    const token = generateToken(`staff_${staff.id}`);

    // Create audit log
    await createAuditLog(
      null,
      'STAFF_LOGIN',
      'STAFF',
      staff.id,
      { method: 'password', role: staff.role },
      req,
      staff.id
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: staff.id,
        staffId: staff.staffId,
        collegeEmail: staff.collegeEmail,
        name: staff.name,
        role: staff.role,
        department: staff.department,
        designation: staff.designation,
        phoneNumber: staff.phoneNumber,
        isEmailVerified: staff.isEmailVerified,
        isPhoneVerified: staff.isPhoneVerified,
        userType: 'staff'
      }
    });
  } catch (error) {
    console.error('Staff login error:', error);
    res.status(500).json({ error: 'Login failed', message: error.message });
  }
};

// Send Login OTP (for Students)
export const sendLoginOTP = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { collegeEmail } = req.body;
    console.log('🔍 Received login request for email:', collegeEmail);

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { collegeEmail }
    });

    console.log('🔍 Database lookup result:', user ? `Found user: ${user.name}` : 'No user found');

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'No account found with this email. Please register first.'
      });
    }

    // User model is only for students, so no need to check role
    // Staff use the Staff model with password login

    if (!user.isActive) {
      return res.status(403).json({ 
        error: 'Account inactive',
        message: 'Your account has been deactivated. Please contact administration.'
      });
    }

    // Allow login even if email not verified - they can verify during login
    if (!user.isEmailVerified) {
      console.log(`⚠️ User ${collegeEmail} attempting login with unverified email - sending OTP anyway`);
    }

    // Generate and send OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 10) * 60000);

    await prisma.oTP.create({
      data: {
        userId: user.id,
        otpCode,
        purpose: 'LOGIN',
        expiresAt
      }
    });

    // Try to send OTP email, but show OTP in console if email fails
    try {
      await sendOTPEmail(collegeEmail, otpCode, 'LOGIN');
      console.log(`✅ Login OTP sent to ${collegeEmail}: ${otpCode}`);
    } catch (emailError) {
      console.error('⚠️ Failed to send OTP email:', emailError.message);
      console.log(`🔑 LOGIN OTP for ${collegeEmail}: ${otpCode} (Check console for OTP)`);
    }

    res.json({
      message: 'OTP sent to your college email. Check console if email is not configured.',
      email: collegeEmail
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Failed to send OTP', message: error.message });
  }
};

// Verify OTP and Login
export const verifyOTPAndLogin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { collegeEmail, otpCode } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { collegeEmail }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find valid OTP
    const otp = await prisma.oTP.findFirst({
      where: {
        userId: user.id,
        otpCode,
        isUsed: false,
        expiresAt: { gte: new Date() }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!otp) {
      return res.status(400).json({ 
        error: 'Invalid or expired OTP',
        message: 'Please request a new OTP'
      });
    }

    // Mark OTP as used
    await prisma.oTP.update({
      where: { id: otp.id },
      data: { isUsed: true }
    });

    // Update email verification if this was for email verification
    if (otp.purpose === 'EMAIL_VERIFICATION') {
      await prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true }
      });
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    // Generate JWT token
    const token = generateToken(user.id);

    // Create audit log
    await createAuditLog(user.id, 'USER_LOGIN', 'USER', user.id, { purpose: otp.purpose }, req);

    // Return user data and token
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        collegeEmail: true,
        name: true,
        phoneNumber: true,
        usn: true,
        department: true,
        semester: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        lastLoginAt: true
      }
    });

    // Enrich student data with current semester calculated from USN
    const enrichedUserData = enrichUserWithCurrentSemester(userData);

    res.json({
      message: 'Login successful',
      token,
      user: enrichedUserData
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ error: 'Verification failed', message: error.message });
  }
};

// Resend OTP
export const resendOTP = async (req, res) => {
  try {
    const { collegeEmail, purpose } = req.body;

    if (!collegeEmail || !purpose) {
      return res.status(400).json({ 
        error: 'Missing parameters',
        message: 'College email and purpose are required'
      });
    }

    const user = await prisma.user.findUnique({
      where: { collegeEmail }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate new OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 10) * 60000);

    await prisma.oTP.create({
      data: {
        userId: user.id,
        otpCode,
        purpose,
        expiresAt
      }
    });

    // Try to send OTP email, but show OTP in console if email fails
    try {
      await sendOTPEmail(collegeEmail, otpCode, purpose);
      console.log(`✅ OTP resent to ${collegeEmail}: ${otpCode}`);
    } catch (emailError) {
      console.error('⚠️ Failed to send OTP email:', emailError.message);
      console.log(`🔑 RESEND OTP for ${collegeEmail}: ${otpCode} (Purpose: ${purpose})`);
    }

    res.json({
      message: 'OTP resent successfully. Check console if email is not configured.',
      email: collegeEmail
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ error: 'Failed to resend OTP', message: error.message });
  }
};

// Get Current User
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Check if this is a staff user (ID starts with 'staff_')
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
          isActive: true,
          lastLoginAt: true,
          createdAt: true
        }
      });

      if (!staff) {
        return res.status(404).json({ error: 'Staff not found' });
      }

      return res.json({ 
        user: {
          ...staff,
          userType: 'staff'
        }
      });
    }

    // Otherwise, it's a student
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
        isActive: true,
        lastLoginAt: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Enrich student data with current semester calculated from USN
    const enrichedUser = enrichUserWithCurrentSemester(user);

    res.json({ 
      user: {
        ...enrichedUser,
        role: 'STUDENT',
        userType: 'student'
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
};

// Logout
export const logout = async (req, res) => {
  try {
    // Get user ID - handle both string and object cases
    const userId = typeof req.user.id === 'string' ? req.user.id : req.user.id.id;
    
    // Create audit log
    await createAuditLog(userId, 'USER_LOGOUT', 'USER', userId, {}, req);

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    // Don't fail logout even if audit log fails
    res.json({ message: 'Logout successful' });
  }
};

import express from 'express';
import { 
  register, 
  staffLogin,
  sendLoginOTP, 
  verifyOTPAndLogin, 
  resendOTP,
  getCurrentUser,
  logout
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateRegister, validateLogin, validateStaffLogin, validateVerifyOTP } from '../middleware/validators.js';

const router = express.Router();

// Public routes
router.post('/register', validateRegister, register);
router.post('/login/staff', validateStaffLogin, staffLogin); // Staff password login
router.post('/login/send-otp', validateLogin, sendLoginOTP); // Student OTP login
router.post('/login/verify-otp', validateVerifyOTP, verifyOTPAndLogin);
router.post('/resend-otp', resendOTP);

// Protected routes
router.get('/me', authenticate, getCurrentUser);
router.post('/logout', authenticate, logout);

export default router;

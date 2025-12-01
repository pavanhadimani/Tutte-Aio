import nodemailer from 'nodemailer';

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Generate OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
export const sendOTPEmail = async (email, otp, purpose) => {
  try {
    const purposeText = {
      'EMAIL_VERIFICATION': 'verify your college email',
      'PHONE_VERIFICATION': 'verify your phone number',
      'LOGIN': 'login to your account'
    };

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `Your OTP for ${purposeText[purpose] || 'verification'}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .otp-box { background: white; border: 2px dashed #2563eb; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; color: #2563eb; margin: 20px 0; border-radius: 8px; letter-spacing: 8px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>CITNC College ERP</h1>
            </div>
            <div class="content">
              <h2>Your One-Time Password (OTP)</h2>
              <p>Hello,</p>
              <p>You requested an OTP to ${purposeText[purpose] || 'complete verification'}.</p>
              <div class="otp-box">${otp}</div>
              <p>This OTP is valid for <strong>${process.env.OTP_EXPIRY_MINUTES || 10} minutes</strong>.</p>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong> Do not share this OTP with anyone. CITNC staff will never ask for your OTP.
              </div>
              <p>If you didn't request this OTP, please ignore this email or contact the IT department.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Cambridge Institute of Technology North Campus</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

// Send notification email
export const sendNotificationEmail = async (email, subject, message) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>CITNC College ERP</h1>
            </div>
            <div class="content">
              ${message}
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Cambridge Institute of Technology North Campus</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Notification email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending notification email:', error);
    throw new Error('Failed to send notification email');
  }
};

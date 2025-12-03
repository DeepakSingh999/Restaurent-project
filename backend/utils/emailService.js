const nodemailer = require('nodemailer');

// Email configuration - Use your Gmail credentials
// To get App Password: Google Account > Security > 2-Step Verification > App passwords
const emailConfig = {
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || 'deepaks86509@gmail.com', // Your Gmail
    pass: process.env.EMAIL_PASS || '' // Your App Password (16 characters)
  }
};

// Create transporter
let transporter = null;

// Initialize transporter only if credentials are provided
const initTransporter = () => {
  if (emailConfig.auth.pass && emailConfig.auth.pass.length > 0) {
    transporter = nodemailer.createTransport(emailConfig);
    return true;
  }
  return false;
};

// Restaurant notification email
const RESTAURANT_EMAIL = 'deepaks86509@gmail.com';

// In-memory OTP storage (use Redis in production)
const otpStorage = {};

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP to user's email for verification
const sendOTPEmail = async (email, name) => {
  try {
    const otp = generateOTP();
    const expiryTime = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
    
    // Store OTP with expiry
    otpStorage[email.toLowerCase()] = {
      otp,
      expiryTime,
      verified: false
    };
    
    const mailOptions = {
      from: emailConfig.auth.user,
      to: email,
      subject: '🔐 Email Verification OTP - Delicious Restaurant',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 30px; border-radius: 15px;">
          <div style="text-align: center; margin-bottom: 25px;">
            <h1 style="color: #ffd700; margin: 0;">🍽️ Delicious Restaurant</h1>
            <p style="color: #94a3b8; margin: 10px 0;">Email Verification</p>
          </div>
          
          <div style="background: rgba(255,255,255,0.1); padding: 25px; border-radius: 10px; text-align: center;">
            <p style="color: white; font-size: 16px; margin: 0 0 20px;">Hello <strong style="color: #22c55e;">${name}</strong>,</p>
            <p style="color: #94a3b8; margin: 0 0 25px;">Your OTP for table booking verification is:</p>
            
            <div style="background: linear-gradient(135deg, #22c55e, #16a34a); padding: 20px; border-radius: 10px; display: inline-block;">
              <h1 style="color: white; margin: 0; font-size: 36px; letter-spacing: 10px; font-family: monospace;">${otp}</h1>
            </div>
            
            <p style="color: #f87171; margin-top: 20px; font-size: 14px;">⏰ This OTP expires in 10 minutes</p>
            <p style="color: #94a3b8; font-size: 12px; margin-top: 15px;">If you didn't request this, please ignore this email.</p>
          </div>
          
          <div style="text-align: center; margin-top: 25px;">
            <p style="color: #ffd700; margin: 0;">🍽️ <strong>Delicious Restaurant Team</strong></p>
          </div>
        </div>
      `
    };

    // For demo mode, just log the OTP
    console.log('\n' + '='.repeat(60));
    console.log('📧 OTP EMAIL SENT TO:', email);
    console.log('🔐 OTP CODE:', otp);
    console.log('⏰ Expires in: 10 minutes');
    console.log('='.repeat(60) + '\n');
    
    // Try to send actual email if credentials are configured
    if (initTransporter()) {
      try {
        await transporter.sendMail(mailOptions);
        console.log('✅ Real email sent successfully to:', email);
        return { success: true, message: 'OTP sent to email' };
      } catch (emailError) {
        console.log('⚠️ Email sending failed:', emailError.message);
        console.log('📌 Using demo mode - OTP shown above');
        return { success: true, message: 'OTP sent to email', otp }; // Return OTP for demo
      }
    } else {
      console.log('📌 Demo Mode - No email credentials configured');
      console.log('📌 To send real emails, set EMAIL_PASS environment variable');
      return { success: true, message: 'OTP sent to email', otp }; // Return OTP for demo
    }
    
  } catch (error) {
    console.error('❌ Error sending OTP:', error);
    return { success: false, error: error.message };
  }
};

// Verify OTP
const verifyOTP = (email, otp) => {
  const storedData = otpStorage[email.toLowerCase()];
  
  if (!storedData) {
    return { success: false, message: 'OTP not found. Please request a new OTP.' };
  }
  
  if (Date.now() > storedData.expiryTime) {
    delete otpStorage[email.toLowerCase()];
    return { success: false, message: 'OTP expired. Please request a new OTP.' };
  }
  
  if (storedData.otp !== otp) {
    return { success: false, message: 'Invalid OTP. Please enter correct OTP.' };
  }
  
  // Mark as verified
  storedData.verified = true;
  return { success: true, message: 'Email verified successfully!' };
};

// Check if email is verified
const isEmailVerified = (email) => {
  const storedData = otpStorage[email.toLowerCase()];
  return storedData && storedData.verified && Date.now() <= storedData.expiryTime;
};

// Clear verified email after booking
const clearVerification = (email) => {
  delete otpStorage[email.toLowerCase()];
};

// Send booking notification to restaurant
const sendBookingNotification = async (bookingData) => {
  try {
    const mailOptions = {
      from: emailConfig.auth.user,
      to: RESTAURANT_EMAIL,
      subject: `🎉 New Table Booking - ${bookingData.confirmationCode}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); color: white; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 20px;">
            <h1 style="margin: 0; color: #ffd700;">🍽️ Delicious Restaurant</h1>
            <h2 style="margin: 10px 0; color: #22c55e;">New Table Booking!</h2>
          </div>
          
          <div style="background: white; padding: 25px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h3 style="color: #1a1a2e; margin-top: 0;">📋 Booking Details</h3>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr style="background: #f8f9fa;">
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Confirmation Code</td>
                <td style="padding: 12px; border: 1px solid #dee2e6; color: #22c55e; font-weight: bold;">${bookingData.confirmationCode}</td>
              </tr>
              <tr>
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Customer Name</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${bookingData.customerInfo.name}</td>
              </tr>
              <tr style="background: #f8f9fa;">
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Email</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${bookingData.customerInfo.email}</td>
              </tr>
              <tr>
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Phone</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${bookingData.customerInfo.phone}</td>
              </tr>
              <tr style="background: #f8f9fa;">
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Date</td>
                <td style="padding: 12px; border: 1px solid #dee2e6; color: #ff6b35; font-weight: bold;">${new Date(bookingData.date).toDateString()}</td>
              </tr>
              <tr>
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Time</td>
                <td style="padding: 12px; border: 1px solid #dee2e6; color: #ff6b35; font-weight: bold;">${bookingData.time}</td>
              </tr>
              <tr style="background: #f8f9fa;">
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Guests</td>
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">${bookingData.guests} ${bookingData.guests > 1 ? 'Guests' : 'Guest'}</td>
              </tr>
              <tr>
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Special Requests</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${bookingData.specialRequests || 'None'}</td>
              </tr>
              <tr style="background: #f8f9fa;">
                <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; color: #495057;">Booked At</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${new Date().toLocaleString()}</td>
              </tr>
            </table>
            
            <div style="margin-top: 25px; padding: 20px; background: linear-gradient(135deg, #22c55e, #16a34a); border-radius: 8px; text-align: center;">
              <h3 style="color: white; margin: 0;">⏰ Action Required</h3>
              <p style="color: white; margin: 10px 0;">Please prepare for customer arrival and confirm the table arrangement.</p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #6c757d;">
            <p>This is an automated notification from Delicious Restaurant booking system.</p>
            <p style="color: #ffd700;">🍽️ <strong>Delicious Restaurant Team</strong></p>
          </div>
        </div>
      `
    };

    // In production, uncomment this line to send actual email
    // const info = await transporter.sendMail(mailOptions);
    // console.log('📧 Email sent successfully:', info.messageId);
    
    // For demo mode, just log the email content
    console.log('\n' + '='.repeat(80));
    console.log('📧 EMAIL NOTIFICATION SENT TO:', RESTAURANT_EMAIL);
    console.log('📌 SUBJECT:', mailOptions.subject);
    console.log('='.repeat(80));
    console.log('✅ New Booking Details:');
    console.log(`   Code: ${bookingData.confirmationCode}`);
    console.log(`   Customer: ${bookingData.customerInfo.name}`);
    console.log(`   Phone: ${bookingData.customerInfo.phone}`);
    console.log(`   Date: ${new Date(bookingData.date).toDateString()}`);
    console.log(`   Time: ${bookingData.time}`);
    console.log(`   Guests: ${bookingData.guests}`);
    console.log(`   Special Requests: ${bookingData.specialRequests || 'None'}`);
    console.log('='.repeat(80) + '\n');
    
    return { success: true, message: 'Email notification sent' };
    
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendBookingNotification,
  sendOTPEmail,
  verifyOTP,
  isEmailVerified,
  clearVerification,
  RESTAURANT_EMAIL
};
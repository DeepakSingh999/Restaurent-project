const Booking = require('../models/Booking');
const { sendBookingNotification, sendOTPEmail, verifyOTP, isEmailVerified, clearVerification, RESTAURANT_EMAIL } = require('../utils/emailService');

// In-memory storage for demo mode
let demoBookings = [];
let bookingIdCounter = 1;

// Generate confirmation code
const generateConfirmationCode = () => {
  return 'BK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();
};

// Validation functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  // Remove spaces and special characters for validation
  const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
  // Check if it's 10 digits (Indian mobile) or starts with country code
  return /^[6-9]\d{9}$/.test(cleanPhone) || /^(\+91|91)?[6-9]\d{9}$/.test(cleanPhone);
};

// Create new booking
exports.createBooking = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      date,
      time,
      guests,
      specialRequests
    } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided (name, email, phone, date, time)'
      });
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'गलत email दाल दी है! Please enter a valid Gmail address (e.g., yourname@gmail.com)'
      });
    }

    // Validate phone number
    if (!validatePhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'गलत mobile number दाल दिया है! Valid mobile number डालें (10 digits, 6-9 से शुरू होना चाहिए) जैसे: 9876543210'
      });
    }

    // ⚠️ CHECK IF EMAIL IS VERIFIED VIA OTP
    if (!isEmailVerified(email)) {
      return res.status(400).json({
        success: false,
        message: '⚠️ Email verify नहीं हुई है! पहले OTP से email verify करें। "Send OTP" बटन पर क्लिक करें।',
        requireOTP: true
      });
    }

    // Check if email already exists in bookings
    const existingEmail = demoBookings.find(booking => 
      booking.customerInfo.email.toLowerCase() === email.toLowerCase() &&
      booking.status !== 'cancelled'
    );

    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'This email address already has an active booking. Please use a different email or cancel your previous booking.'
      });
    }

    // Check if phone number already exists in bookings
    const cleanInputPhone = phone.replace(/[\s\-\(\)\+]/g, '');
    const existingPhone = demoBookings.find(booking => {
      const existingCleanPhone = booking.customerInfo.phone.replace(/[\s\-\(\)\+]/g, '');
      return existingCleanPhone === cleanInputPhone && booking.status !== 'cancelled';
    });

    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: 'This mobile number already has an active booking. Please use a different number or cancel your previous booking.'
      });
    }

    // Validate date is not in the past
    const bookingDate = new Date(date + 'T00:00:00');
    const today = new Date();
    const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    if (bookingDate < todayDateOnly) {
      return res.status(400).json({
        success: false,
        message: 'Booking date cannot be in the past'
      });
    }

    // Demo mode - store in memory
    const confirmationCode = generateConfirmationCode();
    const newBooking = {
      id: bookingIdCounter++,
      confirmationCode,
      customerInfo: { name, email, phone },
      date: bookingDate,
      time,
      guests,
      specialRequests: specialRequests || '',
      status: 'confirmed',
      createdAt: new Date()
    };
    
    demoBookings.push(newBooking);
    
    // Send email notification to restaurant
    const emailResult = await sendBookingNotification(newBooking);
    
    // Clear email verification after successful booking
    clearVerification(email);
    
    console.log('✅ Booking created:', confirmationCode);
    console.log('📧 Email notification result:', emailResult.success ? 'SUCCESS' : 'FAILED');

    res.status(201).json({
      success: true,
      data: newBooking,
      message: `Booking confirmed! Your confirmation code is: ${confirmationCode}`
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
};

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const { date, status } = req.query;

    // Demo mode - return in-memory bookings
    let filteredBookings = [...demoBookings];

    if (date) {
      const searchDate = new Date(date).toISOString().split('T')[0];
      filteredBookings = filteredBookings.filter(booking => booking.date === searchDate);
    }

    if (status) {
      filteredBookings = filteredBookings.filter(booking => booking.status === status);
    }

    res.json({
      success: true,
      data: filteredBookings,
      count: filteredBookings.length,
      message: 'Demo Mode - In-memory data'
    });

  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
};

// Get booking by ID or confirmation code
exports.getBooking = async (req, res) => {
  try {
    const { identifier } = req.params;
    
    // Demo mode - search in memory
    let booking = demoBookings.find(b => 
      b.id.toString() === identifier || 
      b.confirmationCode === identifier.toUpperCase()
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message
    });
  }
};

// Update booking
exports.updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Don't allow updating confirmation code
    delete updateData.confirmationCode;

    const booking = await Booking.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking,
      message: 'Booking updated successfully'
    });

  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking',
      error: error.message
    });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully'
    });

  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message
    });
  }
};

// Get available time slots for a date
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date parameter is required'
      });
    }

    const searchDate = new Date(date);
    
    // Get all bookings for the date
    const bookings = await Booking.find({
      date: {
        $gte: searchDate,
        $lt: new Date(searchDate.getTime() + 24 * 60 * 60 * 1000)
      },
      status: { $ne: 'cancelled' }
    });

    // Generate all possible time slots
    const allSlots = [];
    for (let hour = 11; hour <= 21; hour++) {
      for (let minute of ['00', '30']) {
        const time = `${hour.toString().padStart(2, '0')}:${minute}`;
        allSlots.push(time);
      }
    }

    // Count bookings per time slot
    const slotCounts = {};
    bookings.forEach(booking => {
      slotCounts[booking.time] = (slotCounts[booking.time] || 0) + 1;
    });

    // Filter available slots (max 5 bookings per slot)
    const availableSlots = allSlots.filter(slot => {
      return (slotCounts[slot] || 0) < 5;
    });

    res.json({
      success: true,
      data: availableSlots,
      totalSlots: allSlots.length,
      availableSlots: availableSlots.length
    });

  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching available slots',
      error: error.message
    });
  }
};

// Send OTP to email for verification
exports.sendOTP = async (req, res) => {
  try {
    const { email, name } = req.body;

    // Validate email
    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'गलत email दाल दी है! Valid email डालें जैसे: yourname@gmail.com'
      });
    }

    // Send OTP
    const result = await sendOTPEmail(email, name || 'Customer');

    if (result.success) {
      res.json({
        success: true,
        message: `OTP sent to ${email}! Check your email inbox.`,
        // For demo mode, return OTP (remove in production)
        demoOTP: result.otp
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.'
      });
    }

  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending OTP',
      error: error.message
    });
  }
};

// Verify OTP
exports.verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const result = verifyOTP(email, otp);

    if (result.success) {
      res.json({
        success: true,
        message: '✅ Email verified successfully! अब आप booking कर सकते हैं।',
        verified: true
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        verified: false
      });
    }

  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying OTP',
      error: error.message
    });
  }
};
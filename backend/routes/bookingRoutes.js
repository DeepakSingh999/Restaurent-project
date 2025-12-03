const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createBooking,
  getAllBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getAvailableSlots,
  sendOTP,
  verifyEmailOTP
} = require('../controllers/bookingController');

// Validation middleware for booking creation
const validateBooking = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .isEmail()
    .withMessage('Valid email is required'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required'),
  body('date')
    .isISO8601()
    .withMessage('Valid date is required'),
  body('time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Valid time is required'),
  body('guests')
    .isInt({ min: 1, max: 20 })
    .withMessage('Number of guests must be between 1 and 20')
];

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Public
router.post('/', validateBooking, createBooking);

// @route   POST /api/bookings/send-otp
// @desc    Send OTP to email for verification
// @access  Public
router.post('/send-otp', sendOTP);

// @route   POST /api/bookings/verify-otp
// @desc    Verify OTP
// @access  Public
router.post('/verify-otp', verifyEmailOTP);

// @route   GET /api/bookings
// @desc    Get all bookings
// @access  Private (Admin)
router.get('/', getAllBookings);

// @route   GET /api/bookings/available-slots
// @desc    Get available time slots for a date
// @access  Public
router.get('/available-slots', getAvailableSlots);

// @route   GET /api/bookings/:identifier
// @desc    Get booking by ID or confirmation code
// @access  Public
router.get('/:identifier', getBooking);

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private (Admin)
router.put('/:id', updateBooking);

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel booking
// @access  Public
router.put('/:id/cancel', cancelBooking);

module.exports = router;
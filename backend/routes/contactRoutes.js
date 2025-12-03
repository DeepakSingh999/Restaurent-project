const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  submitContactForm,
  getAllContacts,
  getContactById,
  replyToContact,
  updateContactStatus
} = require('../controllers/contactController');

// Validation middleware for contact form
const validateContact = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .isEmail()
    .withMessage('Valid email is required'),
  body('message')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Message must be at least 10 characters long')
];

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post('/', validateContact, submitContactForm);

// @route   GET /api/contact
// @desc    Get all contact messages
// @access  Private (Admin)
router.get('/', getAllContacts);

// @route   GET /api/contact/:id
// @desc    Get contact message by ID
// @access  Private (Admin)
router.get('/:id', getContactById);

// @route   POST /api/contact/:id/reply
// @desc    Reply to contact message
// @access  Private (Admin)
router.post('/:id/reply', [
  body('reply')
    .trim()
    .notEmpty()
    .withMessage('Reply message is required')
], replyToContact);

// @route   PUT /api/contact/:id/status
// @desc    Update contact status
// @access  Private (Admin)
router.put('/:id/status', [
  body('status')
    .isIn(['new', 'read', 'replied'])
    .withMessage('Valid status is required')
], updateContactStatus);

module.exports = router;
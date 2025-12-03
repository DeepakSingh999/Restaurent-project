const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Admin login
router.post('/login', adminController.adminLogin);

// Create default admin (call once to set up)
router.post('/setup', adminController.createDefaultAdmin);

// Protected routes
router.get('/profile', adminController.verifyAdmin, adminController.getAdminProfile);

module.exports = router;

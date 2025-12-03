const express = require('express');
const router = express.Router();
const {
  getAllMenuItems,
  getMenuItemById,
  getCategories,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} = require('../controllers/menuController');
const { verifyAdmin } = require('../controllers/adminController');

// @route   GET /api/menu
// @desc    Get all menu items
// @access  Public
router.get('/', getAllMenuItems);

// @route   GET /api/menu/categories
// @desc    Get all menu categories
// @access  Public
router.get('/categories', getCategories);

// @route   GET /api/menu/:id
// @desc    Get menu item by ID
// @access  Public
router.get('/:id', getMenuItemById);

// @route   POST /api/menu
// @desc    Create new menu item
// @access  Admin only
router.post('/', verifyAdmin, createMenuItem);

// @route   PUT /api/menu/:id
// @desc    Update menu item
// @access  Admin only
router.put('/:id', verifyAdmin, updateMenuItem);

// @route   DELETE /api/menu/:id
// @desc    Delete menu item
// @access  Admin only
router.delete('/:id', verifyAdmin, deleteMenuItem);

module.exports = router;
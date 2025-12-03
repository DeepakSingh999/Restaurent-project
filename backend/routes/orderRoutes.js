const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  addOrderRating,
  deleteOrder
} = require('../controllers/orderController');
const { protect, adminOnly, optionalAuth } = require('../controllers/authController');

// @route   POST /api/orders
// @desc    Create new order
// @access  Public (but attaches user if logged in)
router.post('/', optionalAuth, createOrder);

// @route   GET /api/orders/my-orders
// @desc    Get logged-in user's order history
// @access  Private
router.get('/my-orders', protect, getMyOrders);

// @route   GET /api/orders
// @desc    Get all orders
// @access  Private (Admin)
router.get('/', protect, adminOnly, getAllOrders);

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', protect, getOrderById);

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Admin)
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

// @route   PUT /api/orders/:id/rating
// @desc    Add rating to order
// @access  Private
router.put('/:id/rating', protect, addOrderRating);

// @route   DELETE /api/orders/:id
// @desc    Delete order
// @access  Private (Admin)
router.delete('/:id', protect, adminOnly, deleteOrder);

module.exports = router;
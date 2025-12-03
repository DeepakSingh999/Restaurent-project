const Order = require('../models/Order');
const mongoose = require('mongoose');

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Validation functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  // Clean the phone number - remove spaces, dashes, +91, etc.
  const cleanPhone = phone.replace(/[\s\-\+]/g, '').replace(/^91/, '');
  // Accept 10 digit numbers
  return cleanPhone.length >= 10 && /^\d+$/.test(cleanPhone);
};

const cleanPhoneNumber = (phone) => {
  return phone.replace(/[\s\-\+]/g, '').replace(/^91/, '').slice(-10);
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (but stores user ID if logged in)
exports.createOrder = async (req, res) => {
  try {
    console.log('📦 Received order request:', JSON.stringify(req.body, null, 2));
    console.log('👤 User ID from token:', req.userId);
    
    const {
      orderId,
      customerInfo,
      items,
      subtotal,
      tax,
      total,
      paymentMethod,
      paymentStatus
    } = req.body;

    // Validate required fields
    if (!customerInfo || !items || !Array.isArray(items) || items.length === 0) {
      console.log('❌ Validation failed: Missing customer info or items');
      return res.status(400).json({
        success: false,
        message: 'Customer information and order items are required'
      });
    }

    // Validate customer info
    const { name, email, phone, address, city, zipcode } = customerInfo;
    
    if (!name || !email || !phone || !address || !city || !zipcode) {
      console.log('❌ Validation failed: Missing required fields', { name, email, phone, address, city, zipcode });
      return res.status(400).json({
        success: false,
        message: 'All customer information fields are required'
      });
    }

    // Validate email format
    if (!validateEmail(email)) {
      console.log('❌ Validation failed: Invalid email', email);
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // Validate phone format (more flexible)
    if (!validatePhone(phone)) {
      console.log('❌ Validation failed: Invalid phone', phone);
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number'
      });
    }

    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    // Create order
    const orderData = {
      orderId: orderId || 'ORD' + Date.now(),
      customerInfo: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: cleanPhoneNumber(phone),
        address: address.trim(),
        city: city.trim(),
        zipcode: zipcode.trim()
      },
      items: items.map(item => ({
        name: item.name,
        price: String(item.price), // Ensure price is string
        quantity: Number(item.quantity) || 1,
        image: item.image || '🍽️'
      })),
      subtotal: Number(subtotal) || 0,
      tax: Number(tax) || 0,
      total: Number(total) || 0,
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: paymentStatus || 'completed',
      orderStatus: 'confirmed'
    };

    // If user is logged in, attach user ID
    if (req.userId) {
      orderData.user = req.userId;
      console.log('✅ Attaching user ID to order:', req.userId);
    } else {
      console.log('⚠️ No user ID found, creating guest order');
    }
    
    console.log('📝 Order data to save:', JSON.stringify(orderData, null, 2));

    const order = await Order.create(orderData);

    console.log('✅ New order created:', order.orderId);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        id: order._id,
        orderId: order.orderId,
        total: order.total,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
};

// @desc    Get user's order history
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    const orders = await Order.find({ user: req.userId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order history',
      error: error.message
    });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    const { status, paymentStatus } = req.query;
    let query = {};

    if (status) query.orderStatus = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    const order = await Order.findById(id).populate('user', 'name email phone');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order or is admin
    if (order.user && order.user._id.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      order
    });

  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;

    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    const updateData = {};
    
    if (orderStatus) {
      const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out-for-delivery', 'delivered', 'cancelled'];
      if (!validStatuses.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid order status'
        });
      }
      updateData.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      const validPaymentStatuses = ['pending', 'completed', 'failed', 'refunded'];
      if (!validPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid payment status'
        });
      }
      updateData.paymentStatus = paymentStatus;
    }

    const order = await Order.findByIdAndUpdate(id, updateData, { new: true });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    console.log('✅ Order status updated:', order.orderId, updateData);

    res.json({
      success: true,
      message: 'Order updated successfully',
      order
    });

  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order',
      error: error.message
    });
  }
};

// @desc    Add rating to order
// @route   PUT /api/orders/:id/rating
// @access  Private
exports.addOrderRating = async (req, res) => {
  try {
    const { id } = req.params;
    const { stars, feedback } = req.body;

    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a rating between 1 and 5 stars'
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user && order.user.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to rate this order'
      });
    }

    order.rating = {
      stars,
      feedback: feedback || '',
      ratedAt: new Date()
    };

    await order.save();

    console.log('✅ Order rated:', order.orderId, stars, 'stars');

    res.json({
      success: true,
      message: 'Thank you for your rating!',
      order
    });

  } catch (error) {
    console.error('Error adding rating:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding rating',
      error: error.message
    });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected. Please try again later.'
      });
    }

    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    console.log('✅ Order deleted:', order.orderId);

    res.json({
      success: true,
      message: 'Order deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting order',
      error: error.message
    });
  }
};
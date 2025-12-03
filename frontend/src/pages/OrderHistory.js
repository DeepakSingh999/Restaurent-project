import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { orderAPI } from '../api/api';
import './OrderHistory.css';

const OrderHistory = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchOrders();
  }, [navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching orders...');
      console.log('🔑 Token:', localStorage.getItem('token') ? 'Present' : 'Missing');
      
      const response = await orderAPI.getMyOrders();
      
      console.log('📦 Orders response:', response.data);
      
      if (response.data.success) {
        setOrders(response.data.orders);
        console.log('✅ Loaded', response.data.orders.length, 'orders from database');
      }
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      console.error('Error details:', error.response?.data);
      // Fallback to local storage
      const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      setOrders(localOrders.reverse());
      console.log('📋 Falling back to local storage:', localOrders.length, 'orders');
      if (localOrders.length === 0) {
        setError('No orders found');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': '#f59e0b',
      'confirmed': '#3b82f6',
      'preparing': '#8b5cf6',
      'ready': '#10b981',
      'out-for-delivery': '#06b6d4',
      'delivered': '#22c55e',
      'cancelled': '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'pending': '⏳',
      'confirmed': '✅',
      'preparing': '👨‍🍳',
      'ready': '🍽️',
      'out-for-delivery': '🚚',
      'delivered': '✨',
      'cancelled': '❌'
    };
    return icons[status] || '📦';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentMethodIcon = (method) => {
    const icons = {
      'card': '💳',
      'upi': '📱',
      'phonepe': '💜',
      'cod': '💵'
    };
    return icons[method] || '💰';
  };

  const getPaymentStatusDisplay = (status, method) => {
    if (method === 'cod') {
      return status === 'completed' ? '✓ Paid' : '⏳ Pay on Delivery';
    }
    return status === 'completed' ? '✓ Paid' : status;
  };

  if (loading) {
    return (
      <div className="order-history-page">
        <div className="container">
          <div className="loading-state">
            <div className="loader"></div>
            <p>Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-history-page">
      <div className="container">
        <div className="order-history-header">
          <h1>📦 My Orders</h1>
          <p>Track and view your order history</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-icon">🛒</div>
            <h2>No Orders Yet</h2>
            <p>You haven't placed any orders yet. Start exploring our delicious menu!</p>
            <Link to="/menu" className="explore-btn">
              Explore Menu 🍕
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order, index) => (
              <div key={order._id || order.orderId || index} className="order-card">
                <div className="order-header">
                  <div className="order-id-section">
                    <span className="order-label">Order ID</span>
                    <span className="order-id">{order.orderId}</span>
                  </div>
                  <div 
                    className="order-status"
                    style={{ backgroundColor: getStatusColor(order.orderStatus || 'confirmed') + '20', color: getStatusColor(order.orderStatus || 'confirmed') }}
                  >
                    {getStatusIcon(order.orderStatus || 'confirmed')} {(order.orderStatus || 'confirmed').replace('-', ' ').toUpperCase()}
                  </div>
                </div>

                <div className="order-date">
                  📅 {formatDate(order.createdAt || order.date)}
                </div>

                <div className="order-items">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-item">
                      <span className="item-image">{item.image || '🍽️'}</span>
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">×{item.quantity}</span>
                      <span className="item-price">{item.price}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="order-payment">
                    {getPaymentMethodIcon(order.paymentMethod)} 
                    <span className="payment-method">{order.paymentMethod?.toUpperCase()}</span>
                    <span className={`payment-status ${order.paymentStatus}`}>
                      {getPaymentStatusDisplay(order.paymentStatus, order.paymentMethod)}
                    </span>
                  </div>
                  <div className="order-total">
                    <span>Total:</span>
                    <span className="total-amount">₹{order.total?.toFixed(2)}</span>
                  </div>
                </div>

                {order.customerInfo && (
                  <div className="delivery-info">
                    <div className="delivery-icon">📍</div>
                    <div className="delivery-address">
                      <p>{order.customerInfo.address}</p>
                      <p>{order.customerInfo.city} - {order.customerInfo.zipcode}</p>
                    </div>
                  </div>
                )}

                {order.rating && (
                  <div className="order-rating">
                    <span>Your Rating:</span>
                    <span className="stars">{'⭐'.repeat(order.rating.stars)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;

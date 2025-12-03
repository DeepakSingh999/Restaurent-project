import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipcode: ''
  });

  // Check if user is logged in
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      alert('Please login first to checkout!');
      navigate('/login');
      return;
    }

    const savedItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    setCartItems(savedItems);
    
    if (savedItems.length === 0) {
      navigate('/cart');
    }
  }, [navigate]);

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = typeof item.price === 'string' ? parseFloat(item.price.replace('₹', '')) : item.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const getTax = () => {
    return getSubtotal() * 0.08;
  };

  const getTotal = () => {
    return getSubtotal() + getTax();
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.name || !formData.phone || !formData.address || !formData.city || !formData.zipcode) {
      alert('Please fill in all required fields!');
      return;
    }

    // Validate email format if provided
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      alert('Please enter a valid email address');
      return;
    }

    // Create order data with proper customer info structure
    const orderData = {
      orderId: 'ORD' + Date.now(),
      items: cartItems,
      customerInfo: {
        name: formData.name.trim(),
        email: formData.email || 'guest@restaurant.com',
        phone: formData.phone.replace(/\s+/g, ''),
        address: formData.address.trim(),
        city: formData.city.trim(),
        zipcode: formData.zipcode.trim()
      },
      subtotal: getSubtotal(),
      tax: getTax(),
      total: getTotal(),
      date: new Date().toISOString()
    };

    // Navigate to Payment page with order data
    navigate('/payment', { state: { orderData } });
  };

  return (
    <div className="checkout">
      <div className="container">
        <div className="checkout-header">
          <h1>Checkout</h1>
          <p>Complete your order</p>
        </div>

        <div className="checkout-content">
          <div className="checkout-form-section">
            <h2>Delivery Information</h2>
            <form onSubmit={handleSubmit} className="checkout-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 XXXXX XXXXX"
                  required
                />
              </div>

              <div className="form-group">
                <label>Delivery Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House/Flat No, Street, Locality"
                  rows="3"
                  required
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Zipcode *</label>
                  <input
                    type="text"
                    name="zipcode"
                    value={formData.zipcode}
                    onChange={handleChange}
                    placeholder="110001"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn place-order-btn">
                Place Order ₹{getTotal().toFixed(2)}
              </button>
            </form>
          </div>

          <div className="order-summary-section">
            <h2>Order Summary</h2>
            <div className="checkout-items">
              {cartItems.map(item => (
                <div key={item.id} className="checkout-item">
                  <div className="checkout-item-image">
                    {item.image && item.image.startsWith('/images/') ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span className="emoji-icon">{item.image}</span>
                    )}
                  </div>
                  <div className="checkout-item-info">
                    <h4>{item.name}</h4>
                    <p>Qty: {item.quantity}</p>
                  </div>
                  <div className="checkout-item-price">
                    {item.price}
                  </div>
                </div>
              ))}
            </div>

            <div className="checkout-summary">
              <div className="summary-line">
                <span>Subtotal:</span>
                <span>₹{getSubtotal().toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>Tax (8%):</span>
                <span>₹{getTax().toFixed(2)}</span>
              </div>
              <div className="summary-line total">
                <span>Total:</span>
                <span>₹{getTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

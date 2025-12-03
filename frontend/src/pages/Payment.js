import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { orderAPI } from '../api/api';
import './Payment.css';

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderData = location.state?.orderData;

  const [selectedMethod, setSelectedMethod] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [crackers, setCrackers] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Card Details
  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: ''
  });
  
  // UPI Details
  const [upiId, setUpiId] = useState('');
  
  // PhonePe Details
  const [phonePeNumber, setPhonePeNumber] = useState('');

  useEffect(() => {
    if (!orderData) {
      navigate('/checkout');
    }
  }, [orderData, navigate]);

  const paymentMethods = [
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: '💳',
      description: 'Visa, Mastercard, RuPay'
    },
    {
      id: 'upi',
      name: 'UPI',
      icon: '📱',
      description: 'Google Pay, BHIM, Paytm UPI'
    },
    {
      id: 'phonepe',
      name: 'PhonePe',
      icon: '💜',
      description: 'Pay using PhonePe wallet'
    },
    {
      id: 'cod',
      name: 'Cash on Delivery',
      icon: '💵',
      description: 'Pay when you receive your order'
    }
  ];

  const handleCardChange = (e) => {
    let { name, value } = e.target;
    
    if (name === 'cardNumber') {
      value = value.replace(/\D/g, '').slice(0, 16);
      value = value.replace(/(\d{4})/g, '$1 ').trim();
    }
    if (name === 'expiry') {
      value = value.replace(/\D/g, '').slice(0, 4);
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2);
      }
    }
    if (name === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 3);
    }
    
    setCardData({ ...cardData, [name]: value });
  };

  const validatePayment = () => {
    if (selectedMethod === 'card') {
      if (!cardData.cardNumber || cardData.cardNumber.replace(/\s/g, '').length !== 16) {
        alert('Please enter a valid 16-digit card number');
        return false;
      }
      if (!cardData.cardName) {
        alert('Please enter cardholder name');
        return false;
      }
      if (!cardData.expiry || cardData.expiry.length !== 5) {
        alert('Please enter valid expiry date (MM/YY)');
        return false;
      }
      if (!cardData.cvv || cardData.cvv.length !== 3) {
        alert('Please enter valid CVV');
        return false;
      }
    } else if (selectedMethod === 'upi') {
      if (!upiId || !upiId.includes('@')) {
        alert('Please enter a valid UPI ID (e.g., name@paytm)');
        return false;
      }
    } else if (selectedMethod === 'phonepe') {
      if (!phonePeNumber || phonePeNumber.length !== 10) {
        alert('Please enter a valid 10-digit phone number');
        return false;
      }
    } else if (selectedMethod === 'cod') {
      // No validation needed for COD
      return true;
    }
    return true;
  };

  const handlePayment = async () => {
    if (!selectedMethod) {
      alert('Please select a payment method');
      return;
    }
    
    if (!validatePayment()) return;

    setIsProcessing(true);

    try {
      // Prepare order data for API
      const apiOrderData = {
        orderId: orderData.orderId,
        customerInfo: {
          name: orderData.customerInfo.name,
          email: orderData.customerInfo.email || 'guest@restaurant.com',
          phone: orderData.customerInfo.phone,
          address: orderData.customerInfo.address,
          city: orderData.customerInfo.city,
          zipcode: orderData.customerInfo.zipcode || '000000'
        },
        items: orderData.items.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image || '🍽️'
        })),
        subtotal: orderData.subtotal,
        tax: orderData.tax,
        total: orderData.total,
        paymentMethod: selectedMethod,
        paymentStatus: selectedMethod === 'cod' ? 'pending' : 'completed'
      };

      console.log('📦 Sending order to API:', apiOrderData);
      console.log('🔑 Token:', localStorage.getItem('token') ? 'Present' : 'Missing');

      // Save order to database
      const response = await orderAPI.createOrder(apiOrderData);
      
      console.log('✅ API Response:', response.data);
      
      if (response.data.success) {
        // Clear cart after successful payment
        localStorage.removeItem('cartItems');
        localStorage.setItem('cartCount', '0');
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { count: 0 } }));

        // Save order locally as well
        const order = {
          ...orderData,
          _id: response.data.order.id,
          dbOrderId: response.data.order.id,
          paymentMethod: selectedMethod,
          paymentStatus: selectedMethod === 'cod' ? 'pending' : 'completed',
          orderStatus: 'confirmed',
          paidAt: new Date().toISOString()
        };
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));

        // Navigate to Rating page
        navigate('/rating', { state: { orderData: order } });
      } else {
        alert(response.data.message || 'Error processing order. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      console.error('Error response:', error.response?.data);
      
      // Show actual error message
      const errorMessage = error.response?.data?.message || 'Error processing order. Please try again.';
      alert(`Order Failed: ${errorMessage}`);
      
      // Still save locally as backup
      localStorage.removeItem('cartItems');
      localStorage.setItem('cartCount', '0');
      window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { count: 0 } }));

      const order = {
        ...orderData,
        paymentMethod: selectedMethod,
        paymentStatus: selectedMethod === 'cod' ? 'pending' : 'completed',
        orderStatus: 'confirmed',
        paidAt: new Date().toISOString(),
        savedLocally: true // Mark as locally saved
      };
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      orders.push(order);
      localStorage.setItem('orders', JSON.stringify(orders));

      navigate('/rating', { state: { orderData: order } });
    } finally {
      setIsProcessing(false);
    }
  };

  const closeSuccess = () => {
    setShowSuccess(false);
    navigate('/');
  };

  if (!orderData) return null;

  return (
    <div className="payment-page">
      {/* Success Celebration Popup */}
      {showSuccess && (
        <div className="success-overlay">
          {/* Crackers */}
          <div className="crackers-container">
            {crackers.map(cracker => (
              <div
                key={cracker.id}
                className="cracker"
                style={{
                  left: `${cracker.left}%`,
                  animationDelay: `${cracker.delay}s`,
                  animationDuration: `${cracker.duration}s`,
                  backgroundColor: cracker.color,
                  width: `${cracker.size}px`,
                  height: `${cracker.size}px`
                }}
              />
            ))}
          </div>
          
          {/* Fireworks */}
          <div className="firework fw-1">🎆</div>
          <div className="firework fw-2">🎇</div>
          <div className="firework fw-3">🎆</div>
          <div className="firework fw-4">✨</div>
          <div className="firework fw-5">🎇</div>
          
          <div className="success-modal">
            <div className="success-icon">🎉</div>
            <div className="success-emojis">💰 ✅ 🎊 💳 🎉</div>
            <h2>Payment Successful!</h2>
            <p className="order-id">Order ID: <strong>{orderData.orderId}</strong></p>
            <p className="amount-paid">Amount Paid: <strong>₹{orderData.total.toFixed(2)}</strong></p>
            <p className="payment-via">
              Paid via: <strong>
                {selectedMethod === 'card' && '💳 Card'}
                {selectedMethod === 'upi' && '📱 UPI'}
                {selectedMethod === 'phonepe' && '💜 PhonePe'}
                {selectedMethod === 'cod' && '💵 Cash on Delivery'}
              </strong>
            </p>
            <div className="delivery-info">
              <p>🚚 Your order will be delivered soon!</p>
              <p>📍 {orderData.customerInfo.address}, {orderData.customerInfo.city}</p>
            </div>
            <div className="thank-you">
              <span>🙏</span> Thank You, {orderData.customerInfo.name}! <span>🙏</span>
            </div>
            <button className="close-btn" onClick={closeSuccess}>
              ✨ Done ✨
            </button>
          </div>
        </div>
      )}

      <div className="container">
        <div className="payment-header">
          <h1>💳 Payment</h1>
          <p>Choose your preferred payment method</p>
        </div>

        <div className="payment-content">
          {/* Payment Methods */}
          <div className="payment-methods-section">
            <h2>Select Payment Method</h2>
            
            <div className="payment-methods">
              {paymentMethods.map(method => (
                <div
                  key={method.id}
                  className={`payment-method-card ${selectedMethod === method.id ? 'selected' : ''}`}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  <div className="method-icon">{method.icon}</div>
                  <div className="method-info">
                    <h3>{method.name}</h3>
                    <p>{method.description}</p>
                  </div>
                  {selectedMethod === method.id && (
                    <div className="selected-check">✓</div>
                  )}
                </div>
              ))}
            </div>

            {/* Card Payment Form */}
            {selectedMethod === 'card' && (
              <div className="payment-form card-form">
                <h3>💳 Enter Card Details</h3>
                <div className="card-logos">
                  <span className="card-logo visa">VISA</span>
                  <span className="card-logo mastercard">MC</span>
                  <span className="card-logo rupay">RuPay</span>
                </div>
                
                <div className="form-group">
                  <label>Card Number</label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={cardData.cardNumber}
                    onChange={handleCardChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                  />
                </div>
                
                <div className="form-group">
                  <label>Cardholder Name</label>
                  <input
                    type="text"
                    name="cardName"
                    value={cardData.cardName}
                    onChange={handleCardChange}
                    placeholder="Name on card"
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      name="expiry"
                      value={cardData.expiry}
                      onChange={handleCardChange}
                      placeholder="MM/YY"
                      maxLength="5"
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input
                      type="password"
                      name="cvv"
                      value={cardData.cvv}
                      onChange={handleCardChange}
                      placeholder="***"
                      maxLength="3"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* UPI Payment Form */}
            {selectedMethod === 'upi' && (
              <div className="payment-form upi-form">
                <h3>📱 Enter UPI Details</h3>
                <div className="upi-logos">
                  <span className="upi-logo gpay">G Pay</span>
                  <span className="upi-logo paytm">Paytm</span>
                  <span className="upi-logo bhim">BHIM</span>
                </div>
                
                <div className="form-group">
                  <label>UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@paytm"
                  />
                </div>
                
                <div className="upi-qr">
                  <p>Or scan QR code:</p>
                  <div className="qr-placeholder">
                    <span>📷</span>
                    <p>QR Code</p>
                  </div>
                </div>
              </div>
            )}

            {/* PhonePe Payment Form */}
            {selectedMethod === 'phonepe' && (
              <div className="payment-form phonepe-form">
                <h3>💜 PhonePe Payment</h3>
                <div className="phonepe-logo-big">
                  <span>📱</span>
                  <span className="phonepe-text">PhonePe</span>
                </div>
                
                <div className="form-group">
                  <label>Mobile Number (linked with PhonePe)</label>
                  <input
                    type="tel"
                    value={phonePeNumber}
                    onChange={(e) => setPhonePeNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    maxLength="10"
                  />
                </div>
                
                <p className="phonepe-note">
                  💡 You will receive a payment request on your PhonePe app
                </p>
              </div>
            )}

            {/* Cash on Delivery Form */}
            {selectedMethod === 'cod' && (
              <div className="payment-form cod-form">
                <h3>💵 Cash on Delivery</h3>
                <div className="cod-info">
                  <div className="cod-icon-big">🏠💰</div>
                  <p className="cod-note">
                    ✅ No advance payment required
                  </p>
                  <p className="cod-note">
                    💵 Pay ₹{orderData.total.toFixed(2)} when you receive your order
                  </p>
                  <p className="cod-note">
                    📦 Please keep exact change ready for faster delivery
                  </p>
                </div>
              </div>
            )}

            {/* Pay Button */}
            <button 
              className={`pay-now-btn ${selectedMethod ? 'active' : ''}`}
              onClick={handlePayment}
              disabled={!selectedMethod || isProcessing}
            >
              {isProcessing ? 'Processing...' : selectedMethod ? `Pay ₹${orderData.total.toFixed(2)}` : 'Select a payment method'}
            </button>
          </div>

          {/* Order Summary */}
          <div className="order-summary-box">
            <h2>🧾 Order Summary</h2>
            
            <div className="summary-items">
              {orderData.items.map(item => (
                <div key={item.id} className="summary-item">
                  <span className="item-name">{item.name} × {item.quantity}</span>
                  <span className="item-price">{item.price}</span>
                </div>
              ))}
            </div>
            
            <div className="summary-divider"></div>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{orderData.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>₹{orderData.tax.toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>₹{orderData.total.toFixed(2)}</span>
            </div>
            
            <div className="delivery-address">
              <h4>📍 Delivery Address</h4>
              <p>{orderData.customerInfo.name}</p>
              <p>{orderData.customerInfo.address}</p>
              <p>{orderData.customerInfo.city} - {orderData.customerInfo.zipcode}</p>
              <p>📞 {orderData.customerInfo.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;

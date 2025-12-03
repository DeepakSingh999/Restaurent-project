import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Rating.css';

const Rating = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderData = location.state?.orderData;

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);
  const [crackers, setCrackers] = useState([]);

  useEffect(() => {
    if (!orderData) {
      navigate('/');
    }
  }, [orderData, navigate]);

  const handleStarClick = (star) => {
    setRating(star);
  };

  const handleSubmit = () => {
    if (rating === 0) {
      alert('Please give us a rating! ⭐');
      return;
    }

    // Create crackers
    const newCrackers = [];
    for (let i = 0; i < 80; i++) {
      newCrackers.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2 + Math.random() * 3,
        color: ['#ff6b35', '#ffd700', '#22c55e', '#ff1744', '#2196f3', '#e91e63', '#9c27b0', '#00bcd4', '#ff9800', '#4caf50'][Math.floor(Math.random() * 10)],
        size: 8 + Math.random() * 15
      });
    }
    setCrackers(newCrackers);
    setShowCelebration(true);
  };

  const handleClose = () => {
    setShowCelebration(false);
    navigate('/');
  };

  const getRatingText = () => {
    switch(rating) {
      case 1: return '😞 Poor';
      case 2: return '😐 Fair';
      case 3: return '🙂 Good';
      case 4: return '😊 Very Good';
      case 5: return '🤩 Excellent!';
      default: return 'Tap to rate';
    }
  };

  if (!orderData) return null;

  return (
    <div className="rating-page">
      {/* Celebration Popup */}
      {showCelebration && (
        <div className="celebration-overlay">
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
          <div className="firework fw-6">🎆</div>
          <div className="firework fw-7">🎊</div>
          <div className="firework fw-8">🎉</div>

          {/* Thank You Modal */}
          <div className="thankyou-modal">
            <div className="thankyou-icon">🙏</div>
            <div className="stars-display">
              {[1, 2, 3, 4, 5].map(star => (
                <span key={star} className={`display-star ${star <= rating ? 'filled' : ''}`}>
                  ⭐
                </span>
              ))}
            </div>
            <h1>Thank You!</h1>
            <h2>For Visiting My Restaurant</h2>
            <div className="thankyou-emojis">🍽️ 🎉 ❤️ 🎊 🍛</div>
            <p className="customer-name">Dear <strong>{orderData.customerInfo.name}</strong>,</p>
            <p className="thankyou-message">
              Your {rating}-star rating means the world to us! 
              We hope you enjoyed your meal and look forward to serving you again.
            </p>
            <div className="order-info">
              <p>Order ID: <strong>{orderData.orderId}</strong></p>
              <p>Amount: <strong>₹{orderData.total.toFixed(2)}</strong></p>
            </div>
            <div className="visit-again">
              <span>🌟</span> Visit Again Soon! <span>🌟</span>
            </div>
            <button className="done-btn" onClick={handleClose}>
              ✨ Done ✨
            </button>
          </div>
        </div>
      )}

      <div className="container">
        <div className="rating-header">
          <h1>⭐ Rate Your Experience ⭐</h1>
          <p>Your feedback helps us serve you better!</p>
        </div>

        <div className="rating-content">
          <div className="rating-card">
            <div className="order-success-badge">
              <span>✅</span>
              <p>Order Completed Successfully!</p>
            </div>

            <div className="rating-section">
              <h2>How was your experience?</h2>
              
              <div className="stars-container">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className={`star ${star <= (hoverRating || rating) ? 'active' : ''}`}
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    ★
                  </span>
                ))}
              </div>
              
              <p className="rating-text">{getRatingText()}</p>
            </div>

            <div className="feedback-section">
              <label>Share your thoughts (optional)</label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Tell us what you liked or how we can improve..."
                rows="4"
              ></textarea>
            </div>

            <div className="quick-tags">
              <p>What did you like?</p>
              <div className="tags">
                <span className="tag" onClick={() => setFeedback(f => f + ' Great food!')}>🍛 Great Food</span>
                <span className="tag" onClick={() => setFeedback(f => f + ' Fast delivery!')}>🚚 Fast Delivery</span>
                <span className="tag" onClick={() => setFeedback(f => f + ' Good packaging!')}>📦 Good Packaging</span>
                <span className="tag" onClick={() => setFeedback(f => f + ' Tasty!')}>😋 Tasty</span>
                <span className="tag" onClick={() => setFeedback(f => f + ' Value for money!')}>💰 Value for Money</span>
              </div>
            </div>

            <button 
              className={`submit-rating-btn ${rating > 0 ? 'active' : ''}`}
              onClick={handleSubmit}
            >
              Submit Rating
            </button>

            <button className="skip-btn" onClick={() => navigate('/')}>
              Skip for now
            </button>
          </div>

          {/* Order Summary */}
          <div className="order-recap">
            <h3>🧾 Your Order</h3>
            <div className="recap-items">
              {orderData.items.map(item => (
                <div key={item.id} className="recap-item">
                  <span>{item.name} × {item.quantity}</span>
                  <span>{item.price}</span>
                </div>
              ))}
            </div>
            <div className="recap-total">
              <span>Total Paid</span>
              <span>₹{orderData.total.toFixed(2)}</span>
            </div>
            <div className="delivery-to">
              <p>📍 Delivered to:</p>
              <p>{orderData.customerInfo.address}, {orderData.customerInfo.city}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rating;

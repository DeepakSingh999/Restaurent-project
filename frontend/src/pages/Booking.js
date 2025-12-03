import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/api';
import './Booking.css';

const Booking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedTable = location.state?.selectedTable;

  // Check if user is logged in
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      alert('Please login first to book a table!');
      navigate('/login');
    }
  }, [navigate]);

  const [bookingData, setBookingData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    guests: '2',
    tableType: '',
    specialRequests: ''
  });

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [crackers, setCrackers] = useState([]);
  
  // OTP States
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');
  const [demoOtp, setDemoOtp] = useState('');

  useEffect(() => {
    if (selectedTable) {
      setBookingData(prev => ({
        ...prev,
        guests: selectedTable.guests.toString(),
        tableType: selectedTable.name,
        specialRequests: `Selected Table: ${selectedTable.name}`
      }));
    }
  }, [selectedTable]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookingData({
      ...bookingData,
      [name]: value
    });
    
    // Reset OTP verification if email changes
    if (name === 'email') {
      setOtpSent(false);
      setOtpVerified(false);
      setOtp('');
      setOtpError('');
      setOtpSuccess('');
      setDemoOtp('');
    }
  };

  // Send OTP to email
  const handleSendOTP = async () => {
    if (!bookingData.email || !bookingData.name) {
      setOtpError('Please enter your name and email first');
      return;
    }
    
    setOtpLoading(true);
    setOtpError('');
    setOtpSuccess('');
    
    try {
      const response = await api.post('/bookings/send-otp', {
        email: bookingData.email,
        name: bookingData.name
      });
      
      setOtpSent(true);
      setOtpSuccess(`✅ OTP sent to ${bookingData.email}! Check your email.`);
      
      // For demo mode, show the OTP
      if (response.data.demoOTP) {
        setDemoOtp(response.data.demoOTP);
      }
      
    } catch (error) {
      setOtpError(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setOtpError('Please enter 6-digit OTP');
      return;
    }
    
    setOtpLoading(true);
    setOtpError('');
    
    try {
      const response = await api.post('/bookings/verify-otp', {
        email: bookingData.email,
        otp: otp
      });
      
      if (response.data.verified) {
        setOtpVerified(true);
        setOtpSuccess('✅ Email verified successfully! अब आप booking कर सकते हैं।');
        setDemoOtp('');
      }
      
    } catch (error) {
      setOtpError(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/bookings', bookingData);
      
      // Create crackers/confetti
      const newCrackers = [];
      for (let i = 0; i < 50; i++) {
        newCrackers.push({
          id: i,
          left: Math.random() * 100,
          delay: Math.random() * 0.5,
          duration: 2 + Math.random() * 2,
          color: ['#ff6b35', '#ffd700', '#22c55e', '#ff1744', '#2196f3', '#e91e63', '#9c27b0'][Math.floor(Math.random() * 7)],
          size: 8 + Math.random() * 12
        });
      }
      setCrackers(newCrackers);
      setShowCelebration(true);
      
      // Hide celebration after 5 seconds
      setTimeout(() => {
        setShowCelebration(false);
        setCrackers([]);
      }, 5000);
      
      setBookingData({
        name: '',
        email: '',
        phone: '',
        date: '',
        time: '',
        guests: '2',
        specialRequests: ''
      });
      
      // Reset OTP states
      setOtpSent(false);
      setOtpVerified(false);
      setOtp('');
      setOtpError('');
      setOtpSuccess('');
      setDemoOtp('');
    } catch (error) {
      console.error('Error submitting booking:', error);
      const errorMessage = error.response?.data?.message || 'There was an error booking your table. Please try again later.';
      alert(errorMessage);
    }
  };

  // Generate time slots
  const timeSlots = [];
  for (let hour = 11; hour <= 21; hour++) {
    for (let minute of ['00', '30']) {
      const time12 = hour > 12 ? `${hour - 12}:${minute} PM` : hour === 12 ? `${hour}:${minute} PM` : `${hour}:${minute} AM`;
      const time24 = `${hour.toString().padStart(2, '0')}:${minute}`;
      timeSlots.push({ display: time12, value: time24 });
    }
  }

  return (
    <div className="booking">
      {/* Celebration Popup with Crackers */}
      {showCelebration && (
        <div className="celebration-overlay">
          {/* Crackers/Confetti */}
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
          
          {/* Firework bursts */}
          <div className="firework firework-1">🎆</div>
          <div className="firework firework-2">🎇</div>
          <div className="firework firework-3">🎆</div>
          <div className="firework firework-4">🎇</div>
          <div className="firework firework-5">✨</div>
          
          {/* Success Modal */}
          <div className="celebration-modal">
            <div className="celebration-icon">🎉</div>
            <div className="celebration-crackers">🎊 🎆 🎇 🎆 🎊</div>
            <h2>🪑 Your Table Has Been Successfully Booked! 🪑</h2>
            <p>Thank you for choosing us!</p>
            <p className="booking-details">We will send you a confirmation email shortly.</p>
            <div className="celebration-emojis">🍽️ 🥂 🎉 🥳 🎊</div>
            <button className="celebration-btn" onClick={() => setShowCelebration(false)}>
              ✨ Awesome! ✨
            </button>
          </div>
        </div>
      )}

      <div className="container">
        <div className="booking-header">
          <h1>Book a Table</h1>
          <p>Reserve your table for an unforgettable dining experience</p>
        </div>

        {/* Show Selected Table from Contact Page */}
        {selectedTable && (
          <div className="selected-table-banner">
            <div className="banner-icon">{selectedTable.icon}</div>
            <div className="banner-content">
              <h3>✅ Selected Table</h3>
              <p><strong>{selectedTable.name}</strong> - {selectedTable.guests} Guests</p>
            </div>
          </div>
        )}

        <div className="booking-content">
          <div className="booking-info">
            <h2>Reservation Information</h2>
            
            <div className="info-card">
              <div className="info-icon">🕒</div>
              <div>
                <h3>Opening Hours</h3>
                <p>Monday - Friday: 11:00 AM - 10:00 PM</p>
                <p>Saturday: 10:00 AM - 11:00 PM</p>
                <p>Sunday: 10:00 AM - 9:00 PM</p>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">👥</div>
              <div>
                <h3>Group Reservations</h3>
                <p>For parties of 8 or more, please call us directly at +1 (555) 123-4567</p>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">📞</div>
              <div>
                <h3>Contact</h3>
                <p>Phone: +1 (555) 123-4567</p>
                <p>Email: reservations@deliciousrestaurant.com</p>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">🎉</div>
              <div>
                <h3>Special Events</h3>
                <p>We offer private dining rooms for special occasions and corporate events.</p>
              </div>
            </div>
          </div>

          <div className="booking-form">
            <h2>Make a Reservation</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={bookingData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email * {otpVerified && <span className="verified-badge">✅ Verified</span>}</label>
                  <div className="email-otp-container">
                    <input
                      type="email"
                      name="email"
                      value={bookingData.email}
                      onChange={handleChange}
                      disabled={otpVerified}
                      required
                    />
                    {!otpVerified && (
                      <button 
                        type="button" 
                        className={`otp-btn ${otpSent ? 'resend' : 'send'}`}
                        onClick={handleSendOTP}
                        disabled={otpLoading || !bookingData.email || !bookingData.name}
                      >
                        {otpLoading ? '⏳ Sending...' : otpSent ? '🔄 Resend OTP' : '📧 Send OTP'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* OTP Verification Section */}
              {otpSent && !otpVerified && (
                <div className="otp-verification-section">
                  <div className="otp-input-group">
                    <label>🔐 Enter OTP sent to your email</label>
                    <div className="otp-input-container">
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit OTP"
                        maxLength="6"
                        className="otp-input"
                      />
                      <button 
                        type="button" 
                        className="verify-otp-btn"
                        onClick={handleVerifyOTP}
                        disabled={otpLoading || otp.length !== 6}
                      >
                        {otpLoading ? '⏳ Verifying...' : '✅ Verify OTP'}
                      </button>
                    </div>
                    {demoOtp && (
                      <div className="demo-otp-info">
                        📌 <strong>Demo Mode:</strong> Your OTP is <span className="demo-otp">{demoOtp}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* OTP Messages */}
              {otpError && <div className="otp-message error">{otpError}</div>}
              {otpSuccess && <div className="otp-message success">{otpSuccess}</div>}

              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={bookingData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Number of Guests *</label>
                  <select
                    name="guests"
                    value={bookingData.guests}
                    onChange={handleChange}
                    required
                  >
                    {[1,2,3,4,5,6,7,8].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={bookingData.date}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Time *</label>
                  <select
                    name="time"
                    value={bookingData.time}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a time</option>
                    {timeSlots.map(slot => (
                      <option key={slot.value} value={slot.value}>
                        {slot.display}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Special Requests</label>
                <textarea
                  name="specialRequests"
                  value={bookingData.specialRequests}
                  onChange={handleChange}
                  placeholder="Any special dietary requirements, occasion details, or other requests..."
                  rows="4"
                ></textarea>
              </div>

              <button 
                type="submit" 
                className={`btn submit-btn ${!otpVerified ? 'disabled' : ''}`}
                disabled={!otpVerified}
              >
                {otpVerified ? '🪑 Reserve Table' : '⚠️ Please Verify Email First'}
              </button>
              
              {!otpVerified && (
                <p className="verification-notice">
                  📧 Email verification required to prevent fraud bookings
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="booking-policies">
          <h2>Reservation Policies</h2>
          <div className="policies-grid">
            <div className="policy-item">
              <h3>Cancellation Policy</h3>
              <p>Please cancel at least 2 hours before your reservation time to avoid any charges.</p>
            </div>
            <div className="policy-item">
              <h3>Late Arrival</h3>
              <p>Tables will be held for 15 minutes past the reservation time. After that, the table may be released.</p>
            </div>
            <div className="policy-item">
              <h3>Dress Code</h3>
              <p>We maintain a smart casual dress code. No flip-flops or athletic wear, please.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
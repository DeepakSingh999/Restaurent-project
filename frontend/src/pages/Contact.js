import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import './Contact.css';

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [showPopup, setShowPopup] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  const tableOptions = [
    { id: 1, icon: '🪑', name: '2-Seater Table', guests: 2, available: 5 },
    { id: 2, icon: '🪑🪑', name: '4-Seater Table', guests: 4, available: 8 },
    { id: 3, icon: '🪑🪑🪑', name: '6-Seater Table', guests: 6, available: 4 },
    { id: 4, icon: '👨‍👩‍👧‍👦', name: 'Family Table (8+)', guests: 8, available: 3 },
    { id: 5, icon: '👑', name: 'VIP Private Dining', guests: 10, available: 2, vip: true },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/contact', formData);
      setShowPopup(true);
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setShowPopup(true);
    }
  };

  const handleTableSelect = (table) => {
    setSelectedTable(table);
  };

  const handleBookTable = () => {
    setShowPopup(false);
    if (selectedTable) {
      navigate('/booking', { state: { selectedTable: selectedTable } });
    } else {
      navigate('/booking');
    }
  };

  return (
    <div className="contact">
      {/* Tables Available Popup */}
      {showPopup && (
        <div className="popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-icon">🍽️</div>
            <h2>Tables Are Available!</h2>
            <p className="select-hint">👇 Select a table to book:</p>
            <div className="table-info">
              {tableOptions.map((table) => (
                <div 
                  key={table.id}
                  className={`table-item ${table.vip ? 'vip' : ''} ${selectedTable?.id === table.id ? 'selected' : ''}`}
                  onClick={() => handleTableSelect(table)}
                >
                  <span className="table-icon">{table.icon}</span>
                  <span>{table.name}: <strong>{table.available} Available</strong></span>
                  {selectedTable?.id === table.id && <span className="check-mark">✅</span>}
                </div>
              ))}
            </div>
            {selectedTable && (
              <p className="selected-info">
                ✨ Selected: <strong>{selectedTable.name}</strong> ({selectedTable.guests} Guests)
              </p>
            )}
            <p className="popup-message">Thank you for contacting us! Book your table now!</p>
            <div className="popup-buttons">
              <button className="popup-btn book-btn" onClick={handleBookTable}>
                {selectedTable ? `Book ${selectedTable.name}` : 'Book Table Now'}
              </button>
              <button className="popup-btn close-btn" onClick={() => setShowPopup(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <div className="contact-header">
          <h1>Contact Us</h1>
          <p>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <h2>Get in Touch</h2>
            
            <div className="info-item">
              <div className="info-icon">📍</div>
              <div className="info-details">
                <h3>Address</h3>
                <p>123 Restaurant Street<br />City, State 12345</p>
              </div>
            </div>

            <div className="info-item">
              <div className="info-icon">📞</div>
              <div className="info-details">
                <h3>Phone</h3>
                <p>+91 7889140393</p>
              </div>
            </div>

            <div className="info-item">
              <div className="info-icon">✉️</div>
              <div className="info-details">
                <h3>Email</h3>
                <p>deepaks86509@gmail.com</p>
              </div>
            </div>

            <div className="info-item">
              <div className="info-icon">🕒</div>
              <div className="info-details">
                <h3>Opening Hours</h3>
                <p>
                  Monday - Friday: 11:00 AM - 10:00 PM<br />
                  Saturday: 10:00 AM - 11:00 PM<br />
                  Sunday: 10:00 AM - 9:00 PM
                </p>
              </div>
            </div>

            <div className="social-links">
              <h3>Follow Us</h3>
              <div className="social-icons">
                <a href="#" aria-label="Facebook">📘</a>
                <a href="#" aria-label="Instagram">📷</a>
                <a href="#" aria-label="Twitter">🐦</a>
                <a href="#" aria-label="YouTube">📺</a>
              </div>
            </div>
          </div>

          <div className="contact-form">
            <h2>Send us a Message</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="tel"
                  name="phone"
                  placeholder="Your Phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <textarea
                  name="message"
                  placeholder="Your Message"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn submit-btn">
                Send Message
              </button>
            </form>
          </div>
        </div>

        <div className="map-section">
          <h2>Find Us</h2>
          <div className="map-container">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3501.5095395253847!2d77.20659461508096!3d28.632733682418847!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd37b741d057%3A0xcdee88e47393c3f1!2sConnaught%20Place%2C%20New%20Delhi%2C%20Delhi%20110001!5e0!3m2!1sen!2sin!4v1701234567890!5m2!1sen!2sin"
              width="100%"
              height="300"
              style={{ border: 0, borderRadius: '15px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Restaurant Location"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
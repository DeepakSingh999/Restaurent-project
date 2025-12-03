import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import './Auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [crackers, setCrackers] = useState([]);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Load speech synthesis voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // Load voices
      speechSynthesis.getVoices();
      speechSynthesis.onvoiceschanged = () => {
        speechSynthesis.getVoices();
      };
    }
  }, []);

  // Play welcome sound using Web Speech API
  const playWelcomeSound = (userName) => {
    // Create a success sound effect using AudioContext
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Play a pleasant chime sound
    const playChime = (frequency, startTime, duration) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    // Play a celebratory melody
    const now = audioContext.currentTime;
    playChime(523.25, now, 0.2);        // C5
    playChime(659.25, now + 0.15, 0.2); // E5
    playChime(783.99, now + 0.3, 0.2);  // G5
    playChime(1046.50, now + 0.45, 0.4); // C6

    // Use Speech Synthesis for welcome message
    setTimeout(() => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(
          `Welcome to Delicious Restaurant, ${userName}! Thank you for joining us.`
        );
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.volume = 1;
        
        // Try to use a pleasant voice
        const voices = speechSynthesis.getVoices();
        const preferredVoice = voices.find(voice => 
          voice.lang.includes('en') && (voice.name.includes('Female') || voice.name.includes('Samantha') || voice.name.includes('Karen'))
        ) || voices.find(voice => voice.lang.includes('en'));
        
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
        
        speechSynthesis.speak(utterance);
      }
    }, 600);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError('');

    // Check password strength
    if (name === 'password') {
      let strength = 0;
      if (value.length >= 6) strength++;
      if (value.length >= 8) strength++;
      if (/[A-Z]/.test(value)) strength++;
      if (/[0-9]/.test(value)) strength++;
      if (/[^A-Za-z0-9]/.test(value)) strength++;
      setPasswordStrength(strength);
    }
  };

  const createCelebration = () => {
    const newCrackers = [];
    for (let i = 0; i < 60; i++) {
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
  };

  const validateForm = () => {
    if (formData.name.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!/^[6-9]\d{9}$/.test(formData.phone.replace(/\s+/g, ''))) {
      setError('Please enter a valid 10-digit mobile number (starting with 6-9)');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/signup', formData);
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Show celebration
        createCelebration();
        
        // Play welcome sound with user's name
        playWelcomeSound(formData.name.split(' ')[0]);
        
        // Redirect after celebration
        setTimeout(() => {
          setShowCelebration(false);
          navigate('/');
        }, 4500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthLabel = () => {
    if (passwordStrength === 0) return { label: '', color: '' };
    if (passwordStrength <= 2) return { label: 'Weak', color: '#ef4444' };
    if (passwordStrength <= 3) return { label: 'Medium', color: '#f59e0b' };
    if (passwordStrength <= 4) return { label: 'Strong', color: '#22c55e' };
    return { label: 'Very Strong', color: '#10b981' };
  };

  return (
    <div className="auth-page">
      {/* Celebration Overlay */}
      {showCelebration && (
        <div className="celebration-overlay">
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
          <div className="firework firework-1">🎆</div>
          <div className="firework firework-2">🎇</div>
          <div className="firework firework-3">🎆</div>
          <div className="firework firework-4">🎇</div>
          <div className="firework firework-5">✨</div>
          <div className="celebration-modal">
            <div className="celebration-icon">🎉</div>
            <div className="celebration-crackers">🎊 🎆 🎇 🎆 🎊</div>
            <h2>🎊 Account Created Successfully! 🎊</h2>
            <p>Welcome to Delicious Restaurant Family!</p>
            <div className="celebration-emojis">🍽️ 🥂 🎉 🥳 🎊</div>
          </div>
        </div>
      )}

      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-brand">
            <h1>🍽️ Delicious</h1>
            <p>Restaurant</p>
          </div>
          <div className="auth-welcome">
            <h2>Join Our Family!</h2>
            <p>Create an account to unlock exclusive benefits</p>
          </div>
          <div className="auth-features">
            <div className="feature-item">
              <span className="feature-icon">🎁</span>
              <span>Welcome Discount</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🪑</span>
              <span>Priority Reservations</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📱</span>
              <span>Order History</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⭐</span>
              <span>Earn Loyalty Points</span>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-container signup-form">
            <div className="auth-header">
              <h2>Create Account</h2>
              <p>Fill in the details to get started</p>
            </div>

            {error && (
              <div className="auth-error">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>👤 Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>📧 Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>📱 Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>🔒 Password</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {formData.password && (
                  <div className="password-strength">
                    <div className="strength-bar">
                      <div 
                        className="strength-fill"
                        style={{ 
                          width: `${passwordStrength * 20}%`,
                          backgroundColor: getPasswordStrengthLabel().color
                        }}
                      />
                    </div>
                    <span style={{ color: getPasswordStrengthLabel().color }}>
                      {getPasswordStrengthLabel().label}
                    </span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>🔒 Confirm Password</label>
                <div className="password-input">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <span className="password-match-error">Passwords don't match</span>
                )}
                {formData.confirmPassword && formData.password === formData.confirmPassword && formData.password.length >= 6 && (
                  <span className="password-match-success">✓ Passwords match</span>
                )}
              </div>

              <div className="terms-checkbox">
                <label>
                  <input type="checkbox" required />
                  <span>I agree to the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a></span>
                </label>
              </div>

              <button 
                type="submit" 
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    <span className="btn-text">Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span className="btn-text">Create Account</span>
                    <span className="btn-icon">✨</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-divider">
              <span>or</span>
            </div>

            <div className="social-login">
              <button className="social-btn google">
                <img src="https://www.google.com/favicon.ico" alt="Google" />
                Sign up with Google
              </button>
            </div>

            <div className="auth-footer">
              <p>Already have an account? <Link to="/login">Sign In</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;

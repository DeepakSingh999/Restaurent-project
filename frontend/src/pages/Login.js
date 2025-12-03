import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [crackers, setCrackers] = useState([]);

  // Load speech synthesis voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      speechSynthesis.getVoices();
      speechSynthesis.onvoiceschanged = () => {
        speechSynthesis.getVoices();
      };
    }
  }, []);

  // Play welcome back sound
  const playWelcomeBackSound = (userName) => {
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

    // Play a welcoming melody (different from signup)
    const now = audioContext.currentTime;
    playChime(659.25, now, 0.15);        // E5
    playChime(783.99, now + 0.12, 0.15); // G5
    playChime(987.77, now + 0.24, 0.3);  // B5

    // Use Speech Synthesis for welcome back message
    setTimeout(() => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(
          `Welcome back, ${userName}! Great to see you again at Delicious Restaurant.`
        );
        utterance.rate = 0.95;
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
    }, 400);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const createCelebration = () => {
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', formData);
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Show celebration
        createCelebration();
        
        // Play welcome back sound with user's name
        playWelcomeBackSound(response.data.user.name.split(' ')[0]);
        
        // Redirect after celebration
        setTimeout(() => {
          setShowCelebration(false);
          navigate('/');
        }, 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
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
          <div className="celebration-modal">
            <div className="celebration-icon">🎉</div>
            <h2>Welcome Back!</h2>
            <p>Login Successful!</p>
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
          <div className="auth-features">
            <div className="feature-item">
              <span className="feature-icon">🪑</span>
              <span>Book Your Table</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🛒</span>
              <span>Order Online</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⭐</span>
              <span>Exclusive Offers</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎁</span>
              <span>Loyalty Rewards</span>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-container">
            <div className="auth-header">
              <h2>Welcome Back!</h2>
              <p>Sign in to continue to your account</p>
            </div>

            {error && (
              <div className="auth-error">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>📧 Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label>🔒 Password</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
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
              </div>

              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="forgot-link">
                  Forgot Password?
                </Link>
              </div>

              <button 
                type="submit" 
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    <span className="btn-text">Signing in...</span>
                  </>
                ) : (
                  <>
                    <span className="btn-text">Sign In</span>
                    <span className="btn-icon">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-divider">
              <span>or</span>
            </div>

            <div className="social-login">
              <button 
                className="social-btn google"
                onClick={() => {
                  alert('🔐 Google Sign-In Setup Required!\n\nTo enable Google login:\n1. Go to console.cloud.google.com\n2. Create OAuth 2.0 credentials\n3. Add your Client ID to the app\n\nFor now, please use Email/Password login.');
                }}
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" />
                Continue with Google
              </button>
            </div>

            <div className="auth-footer">
              <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

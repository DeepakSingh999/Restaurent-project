import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    // Load cart count from localStorage on mount
    const savedCount = parseInt(localStorage.getItem('cartCount') || '0');
    setCartCount(savedCount);

    // Check if user is logged in
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // Listen for cart update events
    const handleCartUpdate = (event) => {
      setCartCount(event.detail.count);
    };

    // Listen for auth update events
    const handleAuthUpdate = () => {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(null);
      }
    };

    // Listen for user profile update events
    const handleUserUpdated = (event) => {
      setUser(event.detail);
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('authUpdated', handleAuthUpdate);
    window.addEventListener('userUpdated', handleUserUpdated);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('authUpdated', handleAuthUpdate);
      window.removeEventListener('userUpdated', handleUserUpdated);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="nav">
          <Link to="/" className="logo">
            <div className="logo-content">
              <span className="logo-icon">👨‍🍳</span>
              <div className="logo-text">
                <h2>Delicious</h2>
                <span className="logo-tagline">Fine Dining</span>
              </div>
            </div>
          </Link>
          
          <nav className={`nav-links ${isMenuOpen ? 'nav-open' : ''}`}>
            <Link to="/" onClick={() => setIsMenuOpen(false)}><span className="nav-icon">🏠</span>Home</Link>
            <Link to="/menu" onClick={() => setIsMenuOpen(false)}><span className="nav-icon">📋</span>Menu</Link>
            <Link to="/about" onClick={() => setIsMenuOpen(false)}><span className="nav-icon">ℹ️</span>About</Link>
            <Link to="/contact" onClick={() => setIsMenuOpen(false)}><span className="nav-icon">📞</span>Contact</Link>
            <Link to="/booking" className="btn" onClick={() => setIsMenuOpen(false)}><span className="nav-icon">🍽️</span>Book Table</Link>
            <Link to="/cart" className="cart-icon" onClick={() => setIsMenuOpen(false)}>
              🛒 <span className="cart-count">{cartCount}</span>
            </Link>
            
            {/* Auth Section - Only show when logged in */}
            {user && (
              <div className="user-menu" onMouseLeave={() => setShowDropdown(false)}>
                <button 
                  className="user-btn"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <span className="user-avatar">👤</span>
                  <span className="user-name">{user.name.split(' ')[0]}</span>
                  <span className="dropdown-arrow">▼</span>
                </button>
                {showDropdown && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <span className="dropdown-avatar">👤</span>
                      <div>
                        <p className="dropdown-name">{user.name}</p>
                        <p className="dropdown-email">{user.email}</p>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link to="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <span>👤</span> My Profile
                    </Link>
                    <Link to="/orders" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <span>📦</span> My Orders
                    </Link>
                    <Link to="/bookings" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <span>🪑</span> My Bookings
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item logout-btn" onClick={handleLogout}>
                      <span>🚪</span> Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Admin Login Link */}
            <Link to="/admin" className="admin-login-link" onClick={() => setIsMenuOpen(false)}>
              <span className="admin-icon">👨‍🍳</span>
              <span className="admin-text">Admin</span>
            </Link>
          </nav>

          <div 
            className="hamburger"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
import React, { useState, useEffect } from 'react';
import api from '../api/api';
import './AdminDashboard.css';

// Function to play success sound and voice announcement
const playLoginSuccessSound = () => {
  // Create audio context for a pleasant success chime
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  const playTone = (frequency, startTime, duration) => {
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
  
  const now = audioContext.currentTime;
  // Play a pleasant ascending chime (C5 -> E5 -> G5)
  playTone(523.25, now, 0.15);        // C5
  playTone(659.25, now + 0.1, 0.15);  // E5
  playTone(783.99, now + 0.2, 0.3);   // G5
};

const AdminDashboard = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Login form state
  const [loginData, setLoginData] = useState({
    username: '',
    password: ''
  });
  
  // Item form state
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    name: '',
    category: 'mains',
    price: '',
    description: '',
    image: '🍽️',
    available: true
  });

  // Check if admin is already logged in
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const savedAdmin = localStorage.getItem('adminData');
    if (token && savedAdmin) {
      setIsLoggedIn(true);
      setAdmin(JSON.parse(savedAdmin));
      fetchMenuItems();
    }
  }, []);

  // Fetch menu items
  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await api.get('/menu');
      setMenuItems(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch menu items');
    } finally {
      setLoading(false);
    }
  };

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await api.post('/admin/login', loginData);
      const { token, admin } = response.data;
      
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminData', JSON.stringify(admin));
      
      // Play success sound
      playLoginSuccessSound();
      
      setIsLoggedIn(true);
      setAdmin(admin);
      setSuccess('Login successful!');
      fetchMenuItems();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    setIsLoggedIn(false);
    setAdmin(null);
    setMenuItems([]);
    setLoginData({ username: '', password: '' });
  };

  // Handle item form submit (create/update)
  const handleItemSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const token = localStorage.getItem('adminToken');
    const config = {
      headers: { Authorization: `Bearer ${token}` }
    };
    
    try {
      if (editingItem) {
        // Update existing item
        await api.put(`/menu/${editingItem._id}`, itemForm, config);
        setSuccess('Item updated successfully!');
      } else {
        // Create new item
        await api.post('/menu', itemForm, config);
        setSuccess('Item created successfully!');
      }
      
      setShowItemForm(false);
      setEditingItem(null);
      resetItemForm();
      fetchMenuItems();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete item
  const handleDeleteItem = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      return;
    }
    
    setError('');
    setLoading(true);
    
    const token = localStorage.getItem('adminToken');
    const config = {
      headers: { Authorization: `Bearer ${token}` }
    };
    
    try {
      await api.delete(`/menu/${item._id}`, config);
      setSuccess('Item deleted successfully!');
      fetchMenuItems();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    } finally {
      setLoading(false);
    }
  };

  // Edit item
  const handleEditItem = (item) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description || '',
      image: item.image || '🍽️',
      available: item.available !== false
    });
    setShowItemForm(true);
  };

  // Reset item form
  const resetItemForm = () => {
    setItemForm({
      name: '',
      category: 'mains',
      price: '',
      description: '',
      image: '🍽️',
      available: true
    });
  };

  // Setup default admin
  const handleSetupAdmin = async () => {
    try {
      setLoading(true);
      const response = await api.post('/admin/setup');
      setSuccess(`Admin created! Username: admin, Password: admin123`);
      setTimeout(() => setSuccess(''), 10000);
    } catch (err) {
      setError(err.response?.data?.message || 'Setup failed');
    } finally {
      setLoading(false);
    }
  };

  // Categories for dropdown
  const categories = [
    { id: 'pizza', name: 'Pizza' },
    { id: 'pasta', name: 'Pasta' },
    { id: 'mains', name: 'Main Course' },
    { id: 'salads', name: 'Salads' },
    { id: 'desserts', name: 'Desserts' },
    { id: 'beverages', name: 'Beverages' },
    { id: 'starters', name: 'Starters' }
  ];

  // Food emojis for selection
  const foodEmojis = ['🍕', '🍝', '🍔', '🍟', '🌮', '🥗', '🍗', '🍖', '🥩', '🍣', '🍜', '🍲', '🥘', '🍛', '🍱', '🍰', '🍮', '🍨', '🍧', '🎂', '☕', '🍵', '🥤', '🍺', '🍹', '🥂', '🍽️'];

  // Login Page
  if (!isLoggedIn) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-container">
          <div className="admin-login-header">
            <div className="admin-logo">👨‍🍳</div>
            <h1>Admin Dashboard</h1>
            <p>Login to manage your restaurant</p>
          </div>
          
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          
          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="form-group">
              <label>Username or Email</label>
              <input
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                placeholder="Enter username or email"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                placeholder="Enter password"
                required
              />
            </div>
            
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? '⏳ Logging in...' : '🔐 Login'}
            </button>
          </form>
          
          <div className="admin-setup-section">
            <p>First time? Create default admin account:</p>
            <button onClick={handleSetupAdmin} className="setup-btn" disabled={loading}>
              ⚙️ Setup Admin Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Page
  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-left">
          <h1>👨‍🍳 Admin Dashboard</h1>
          <span className="admin-welcome">Welcome, {admin?.username}!</span>
        </div>
        <div className="admin-header-right">
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Stats Cards */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon">🍽️</div>
          <div className="stat-info">
            <h3>{menuItems.length}</h3>
            <p>Total Items</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📂</div>
          <div className="stat-info">
            <h3>{[...new Set(menuItems.map(item => item.category))].length}</h3>
            <p>Categories</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{menuItems.filter(item => item.available !== false).length}</h3>
            <p>Available</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="admin-actions">
        <button 
          onClick={() => {
            setEditingItem(null);
            resetItemForm();
            setShowItemForm(true);
          }} 
          className="add-item-btn"
        >
          ➕ Add New Item
        </button>
        <button onClick={fetchMenuItems} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {/* Item Form Modal */}
      {showItemForm && (
        <div className="modal-overlay">
          <div className="item-form-modal">
            <div className="modal-header">
              <h2>{editingItem ? '✏️ Edit Item' : '➕ Add New Item'}</h2>
              <button onClick={() => setShowItemForm(false)} className="close-btn">×</button>
            </div>
            
            <form onSubmit={handleItemSubmit} className="item-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Item Name *</label>
                  <input
                    type="text"
                    value={itemForm.name}
                    onChange={(e) => setItemForm({...itemForm, name: e.target.value})}
                    placeholder="Enter item name"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={itemForm.category}
                    onChange={(e) => setItemForm({...itemForm, category: e.target.value})}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={itemForm.price}
                    onChange={(e) => setItemForm({...itemForm, price: e.target.value})}
                    placeholder="Enter price"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Icon/Emoji</label>
                  <div className="emoji-selector">
                    <span className="selected-emoji">{itemForm.image}</span>
                    <div className="emoji-grid">
                      {foodEmojis.map(emoji => (
                        <span
                          key={emoji}
                          className={`emoji-option ${itemForm.image === emoji ? 'selected' : ''}`}
                          onClick={() => setItemForm({...itemForm, image: emoji})}
                        >
                          {emoji}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={itemForm.description}
                  onChange={(e) => setItemForm({...itemForm, description: e.target.value})}
                  placeholder="Enter item description"
                  rows="3"
                />
              </div>
              
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={itemForm.available}
                    onChange={(e) => setItemForm({...itemForm, available: e.target.checked})}
                  />
                  Available for order
                </label>
              </div>
              
              <div className="form-actions">
                <button type="button" onClick={() => setShowItemForm(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? '⏳ Saving...' : (editingItem ? '💾 Update Item' : '➕ Add Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Items Table */}
      <div className="menu-items-section">
        <h2>📋 Menu Items</h2>
        
        {loading && <div className="loading">Loading...</div>}
        
        {!loading && menuItems.length === 0 && (
          <div className="no-items">
            <p>No menu items found. Add your first item!</p>
          </div>
        )}
        
        {!loading && menuItems.length > 0 && (
          <div className="items-table-container">
            <table className="items-table">
              <thead>
                <tr>
                  <th>Icon</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menuItems.map(item => (
                  <tr key={item._id || item.id}>
                    <td className="item-icon">{item.image || '🍽️'}</td>
                    <td className="item-name">{item.name}</td>
                    <td className="item-category">
                      <span className={`category-badge ${item.category}`}>
                        {item.category}
                      </span>
                    </td>
                    <td className="item-price">₹{item.price}</td>
                    <td className="item-status">
                      <span className={`status-badge ${item.available !== false ? 'available' : 'unavailable'}`}>
                        {item.available !== false ? '✅ Available' : '❌ Unavailable'}
                      </span>
                    </td>
                    <td className="item-actions">
                      <button 
                        onClick={() => handleEditItem(item)} 
                        className="edit-btn"
                        title="Edit item"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleDeleteItem(item)} 
                        className="delete-btn"
                        title="Delete item"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

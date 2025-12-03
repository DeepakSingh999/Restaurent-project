import React, { useState, useEffect } from 'react';
import api from '../api/api';
import './Menu.css';

const Menu = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Play add to cart success sound
  const playAddToCartSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      const playNote = (frequency, startTime, duration) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);
        
        oscillator.start(audioContext.currentTime + startTime);
        oscillator.stop(audioContext.currentTime + startTime + duration);
      };
      
      // Pop sound (quick ascending notes)
      playNote(800, 0, 0.1);
      playNote(1000, 0.08, 0.1);
      playNote(1200, 0.15, 0.15);
      
      // Voice announcement
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance('Added to cart');
        utterance.rate = 1.1;
        utterance.pitch = 1.2;
        utterance.volume = 0.8;
        window.speechSynthesis.speak(utterance);
      }, 200);
      
    } catch (error) {
      console.log('Sound not supported');
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchMenuItems();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/menu/categories');
      setCategories(response.data.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fallback categories
      setCategories([
        { id: 'all', name: 'All Items' },
        { id: 'pizza', name: 'Pizza' },
        { id: 'pasta', name: 'Pasta' },
        { id: 'mains', name: 'Main Course' },
        { id: 'salads', name: 'Salads' },
        { id: 'desserts', name: 'Desserts' }
      ]);
    }
  };

  const fetchMenuItems = async (category = 'all') => {
    try {
      setLoading(true);
      const response = await api.get(`/menu${category !== 'all' ? `?category=${category}` : ''}`);
      setMenuItems(response.data.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      setError('Failed to load menu items');
      // Fallback menu items
      setMenuItems([
        { id: 1, name: 'Margherita Pizza', category: 'pizza', price: 18.99, description: 'Fresh tomatoes, mozzarella, and basil' },
        { id: 2, name: 'Pepperoni Pizza', category: 'pizza', price: 21.99, description: 'Pepperoni with mozzarella cheese' },
        { id: 3, name: 'Pasta Carbonara', category: 'pasta', price: 16.99, description: 'Creamy pasta with bacon and parmesan' },
        { id: 4, name: 'Pasta Bolognese', category: 'pasta', price: 17.99, description: 'Traditional meat sauce with pasta' },
        { id: 5, name: 'Grilled Steak', category: 'mains', price: 28.99, description: 'Premium beef with seasonal vegetables' },
        { id: 6, name: 'Grilled Salmon', category: 'mains', price: 24.99, description: 'Fresh salmon with lemon and herbs' },
        { id: 7, name: 'Caesar Salad', category: 'salads', price: 12.99, description: 'Crisp lettuce with caesar dressing' },
        { id: 8, name: 'Greek Salad', category: 'salads', price: 13.99, description: 'Fresh vegetables with feta cheese' },
        { id: 9, name: 'Chocolate Cake', category: 'desserts', price: 8.99, description: 'Rich chocolate cake with cream' },
        { id: 10, name: 'Tiramisu', category: 'desserts', price: 9.99, description: 'Classic Italian dessert' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuItems(activeCategory);
  }, [activeCategory]);

  const addToCart = (item) => {
    // Get existing cart items
    const existingItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    
    // Check if item already exists
    const existingItemIndex = existingItems.findIndex(cartItem => cartItem.name === item.name);
    
    if (existingItemIndex > -1) {
      // Item exists, increase quantity
      existingItems[existingItemIndex].quantity += 1;
    } else {
      // New item, add to cart
      const newItem = {
        id: item._id || item.id || Date.now(),
        name: item.name,
        price: `₹${item.price}`,
        quantity: 1,
        image: item.image || '🍽️'
      };
      existingItems.push(newItem);
    }
    
    // Save updated cart
    localStorage.setItem('cartItems', JSON.stringify(existingItems));
    
    // Update cart count
    const totalCount = existingItems.reduce((sum, cartItem) => sum + cartItem.quantity, 0);
    localStorage.setItem('cartCount', totalCount.toString());
    
    // Dispatch custom event to update header cart count
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { count: totalCount } }));
    
    // Show notification
    setNotification(`${item.name} added to cart! 🛒`);
    
    // Play success sound
    playAddToCartSound();
    
    setTimeout(() => setNotification(null), 2000);
  };

  return (
    <div className="menu">
      {/* Notification */}
      {notification && (
        <div className="cart-notification">
          {notification}
        </div>
      )}
      <div className="container">
        <div className="menu-header">
          <h1>Our Menu</h1>
          <p>Discover our delicious selection of carefully crafted dishes</p>
        </div>

        <div className="menu-categories">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {loading && <div className="loading">Loading menu items...</div>}
        {error && <div className="error">{error}</div>}
        
        <div className="menu-grid">
          {menuItems
            .filter(item => activeCategory === 'all' || item.category === activeCategory)
            .filter(item => item.available !== false)
            .map(item => (
            <div key={item._id || item.id} className="menu-item">
              <div className="item-image">
                {item.image || '🍽️'}
              </div>
              <div className="item-content">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="item-footer">
                  <span className="price">₹{item.price}</span>
                  <button 
                    className="btn add-to-cart"
                    onClick={() => addToCart(item)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Menu;
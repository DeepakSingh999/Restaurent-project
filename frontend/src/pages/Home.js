import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [showBiryaniModal, setShowBiryaniModal] = useState(false);
  const [showChickenModal, setShowChickenModal] = useState(false);
  const [showVegModal, setShowVegModal] = useState(false);
  const [showDrinksModal, setShowDrinksModal] = useState(false);
  const [showCakeModal, setShowCakeModal] = useState(false);
  const [showSnacksModal, setShowSnacksModal] = useState(false);
  const [notification, setNotification] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [cartCount, setCartCount] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeCrackers, setWelcomeCrackers] = useState([]);

  // Check if user is logged in, redirect to login if not
  const handleExploreMenu = (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/menu');
    } else {
      navigate('/login');
    }
  };

  // Play feature click sound
  const playFeatureSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      const playNote = (frequency, startTime, duration) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.25, audioContext.currentTime + startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);
        
        oscillator.start(audioContext.currentTime + startTime);
        oscillator.stop(audioContext.currentTime + startTime + duration);
      };
      
      // Celebration sound (ascending sparkle notes)
      playNote(523, 0, 0.15);      // C5
      playNote(659, 0.1, 0.15);    // E5
      playNote(784, 0.2, 0.15);    // G5
      playNote(1047, 0.3, 0.2);    // C6
      
    } catch (error) {
      console.log('Sound not supported');
    }
  };

  const handleFeatureClick = () => {
    // Play celebration sound
    playFeatureSound();
    
    // Create crackers
    const newCrackers = [];
    for (let i = 0; i < 70; i++) {
      newCrackers.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2 + Math.random() * 2.5,
        color: ['#ff6b35', '#ffd700', '#22c55e', '#ff1744', '#2196f3', '#e91e63', '#9c27b0', '#00bcd4', '#ff9800'][Math.floor(Math.random() * 9)],
        size: 8 + Math.random() * 14
      });
    }
    setWelcomeCrackers(newCrackers);
    setShowWelcome(true);
  };

  // Play add to cart success sound
  const playAddToCartSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create a pleasant "pop" sound followed by a chime
      const playNote = (frequency, startTime, duration, type = 'sine') => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);
        oscillator.type = type;
        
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

  const addToCart = (itemName, itemPrice, itemImage = '🍽️') => {
    // Get existing cart items
    const existingItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    
    // Check if item already exists
    const existingItemIndex = existingItems.findIndex(item => item.name === itemName);
    
    if (existingItemIndex > -1) {
      // Item exists, increase quantity
      existingItems[existingItemIndex].quantity += 1;
    } else {
      // New item, add to cart
      const newItem = {
        id: Date.now(),
        name: itemName,
        price: itemPrice,
        quantity: 1,
        image: itemImage
      };
      existingItems.push(newItem);
    }
    
    // Save updated cart
    localStorage.setItem('cartItems', JSON.stringify(existingItems));
    
    // Update cart count
    const totalCount = existingItems.reduce((sum, item) => sum + item.quantity, 0);
    localStorage.setItem('cartCount', totalCount.toString());
    setCartCount(totalCount);
    
    // Dispatch custom event to update header
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { count: totalCount } }));
    
    // Show notification
    setNotification(`${itemName} added to cart! 🛒`);
    
    // Play success sound
    playAddToCartSound();
    
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const biryaniVarieties = [
    { name: 'Mutton Biryani', price: '₹499', desc: 'Aromatic basmati rice with tender mutton pieces', icon: '🍛', image: '/images/mutton-biryani.jpg', category: 'Biryani' },
    { name: 'Mutton Dum Biryani', price: '₹599', desc: 'Slow-cooked mutton with fragrant spices in sealed pot', icon: '🍲', image: '/images/mutton-nihari.jpg', category: 'Biryani' },
    { name: 'Mutton Handi Biryani', price: '₹549', desc: 'Special handi-style with bone-in mutton chunks', icon: '🥘', image: '/images/mutton-korma.jpg', category: 'Biryani' },
    { name: 'Awadhi Mutton Biryani', price: '₹649', desc: 'Lucknowi style with tender mutton and aromatic herbs', icon: '🍛', image: '/images/mutton-biryani.jpg', category: 'Biryani' },
    { name: 'Hyderabadi Mutton Biryani', price: '₹699', desc: 'Authentic Hyderabadi style with premium mutton', icon: '🍲', image: '/images/mutton-nihari.jpg', category: 'Biryani' },
    { name: 'Kolkata Mutton Biryani', price: '₹529', desc: 'Bengali style with potato and boiled eggs', icon: '🥚', image: '/images/mutton-korma.jpg', category: 'Biryani' },
    { name: 'Mutton Korma', price: '₹449', desc: 'Rich and creamy mutton curry with cashew gravy', icon: '🍲', image: '/images/mutton-korma.jpg', category: 'Curry' },
    { name: 'Mutton Rogan Josh', price: '₹479', desc: 'Kashmiri style mutton in aromatic red gravy', icon: '🌶️', image: '/images/mutton-roganjosh.jpg', category: 'Curry' },
    { name: 'Mutton Keema', price: '₹399', desc: 'Spiced minced mutton with peas and potatoes', icon: '🥘', image: '/images/mutton-keema.jpg', category: 'Curry' },
    { name: 'Mutton Pepper Fry', price: '₹499', desc: 'South Indian style dry mutton with crushed pepper', icon: '🌶️', image: '/images/mutton-chops.jpg', category: 'Dry' },
    { name: 'Mutton Seekh Kebab', price: '₹429', desc: 'Grilled minced mutton skewers with spices', icon: '🍢', image: '/images/mutton-seekh.jpg', category: 'Kebab' },
    { name: 'Mutton Chapli Kebab', price: '₹399', desc: 'Flat minced mutton patties with herbs', icon: '🍖', image: '/images/mutton-seekh.jpg', category: 'Kebab' },
    { name: 'Mutton Chops', price: '₹549', desc: 'Tender mutton chops marinated and grilled', icon: '🥩', image: '/images/mutton-chops.jpg', category: 'Grilled' },
    { name: 'Mutton Nihari', price: '₹529', desc: 'Slow-cooked overnight mutton stew', icon: '🍲', image: '/images/mutton-nihari.jpg', category: 'Stew' },
    { name: 'Mutton Haleem', price: '₹479', desc: 'Wheat and lentils cooked with mutton', icon: '🥘', image: '/images/mutton-keema.jpg', category: 'Stew' }
  ];

  const chickenItems = [
    { name: 'Chicken Tikka Masala', price: '₹379', desc: 'Grilled chicken in rich tomato cream sauce', icon: '🍗', image: '/images/chicken-tikka.jpg', category: 'Tikka' },
    { name: 'Tandoori Chicken', price: '₹399', desc: 'Clay oven roasted chicken with spices', icon: '🍖', image: '/images/tandoori-chicken.jpg', category: 'Tikka' },
    { name: 'Chicken Malai Tikka', price: '₹349', desc: 'Creamy marinated chicken pieces', icon: '🍗', image: '/images/chicken-malai.jpg', category: 'Tikka' },
    { name: 'Chicken Hariyali Tikka', price: '₹359', desc: 'Green mint and coriander marinated tikka', icon: '🌿', image: '/images/chicken-tikka.jpg', category: 'Tikka' },
    { name: 'Chicken Reshmi Kebab', price: '₹329', desc: 'Soft and silky chicken kebabs', icon: '🍢', image: '/images/chicken-kebab.jpg', category: 'Tikka' },
    { name: 'Butter Chicken', price: '₹419', desc: 'Creamy tomato gravy with tender chicken', icon: '🍛', image: '/images/butter-chicken.jpg', category: 'Curry' },
    { name: 'Chicken Korma', price: '₹389', desc: 'Rich cashew and cream based chicken curry', icon: '🍲', image: '/images/chicken-curry.jpg', category: 'Curry' },
    { name: 'Chicken Kadai', price: '₹369', desc: 'Spicy chicken cooked in wok with peppers', icon: '🥘', image: '/images/chicken-curry.jpg', category: 'Curry' },
    { name: 'Chicken Do Pyaza', price: '₹379', desc: 'Chicken curry with double onions', icon: '🧅', image: '/images/chicken-curry.jpg', category: 'Curry' },
    { name: 'Chicken Chettinad', price: '₹399', desc: 'South Indian spicy chicken curry', icon: '🌶️', image: '/images/chicken-curry.jpg', category: 'Curry' },
    { name: 'Chicken Biryani', price: '₹379', desc: 'Fragrant basmati rice with chicken', icon: '🍚', image: '/images/chicken-biryani.jpg', category: 'Biryani' },
    { name: 'Chicken Dum Biryani', price: '₹429', desc: 'Slow-cooked layered chicken biryani', icon: '🍲', image: '/images/chicken-biryani.jpg', category: 'Biryani' },
    { name: 'Chicken 65', price: '₹329', desc: 'Spicy deep-fried chicken starter', icon: '🔥', image: '/images/chicken-65.jpg', category: 'Fry' },
    { name: 'Chicken Lollipop', price: '₹349', desc: 'Indo-Chinese style chicken wings', icon: '🍗', image: '/images/chicken-65.jpg', category: 'Fry' },
    { name: 'Chicken Seekh Kebab', price: '₹339', desc: 'Minced chicken grilled on skewers', icon: '🍢', image: '/images/chicken-kebab.jpg', category: 'Kebab' }
  ];

  const vegItems = [
    { name: 'Paneer Tikka Masala', price: '₹299', desc: 'Grilled cottage cheese in rich gravy', icon: '🧀', image: '/images/paneer-tikka.jpg', category: 'Paneer' },
    { name: 'Palak Paneer', price: '₹279', desc: 'Cottage cheese in spinach gravy', icon: '🥬', image: '/images/palak-paneer.jpg', category: 'Paneer' },
    { name: 'Kadai Paneer', price: '₹289', desc: 'Spicy paneer with bell peppers', icon: '🫑', image: '/images/paneer-tikka.jpg', category: 'Paneer' },
    { name: 'Paneer Butter Masala', price: '₹309', desc: 'Creamy tomato gravy with paneer', icon: '🧈', image: '/images/paneer-tikka.jpg', category: 'Paneer' },
    { name: 'Shahi Paneer', price: '₹319', desc: 'Royal creamy cashew paneer curry', icon: '👑', image: '/images/paneer-tikka.jpg', category: 'Paneer' },
    { name: 'Mixed Veg Curry', price: '₹249', desc: 'Assorted vegetables in curry sauce', icon: '🥗', image: '/images/mixed-veg.jpg', category: 'Curry' },
    { name: 'Veg Korma', price: '₹269', desc: 'Vegetables in creamy coconut gravy', icon: '🥥', image: '/images/mixed-veg.jpg', category: 'Curry' },
    { name: 'Baingan Bharta', price: '₹229', desc: 'Smoky mashed eggplant curry', icon: '🍆', image: '/images/mixed-veg.jpg', category: 'Curry' },
    { name: 'Bhindi Masala', price: '₹219', desc: 'Spiced okra stir fry', icon: '🌿', image: '/images/mixed-veg.jpg', category: 'Curry' },
    { name: 'Aloo Gobi', price: '₹209', desc: 'Potato and cauliflower curry', icon: '🥔', image: '/images/mixed-veg.jpg', category: 'Curry' },
    { name: 'Dal Makhani', price: '₹239', desc: 'Creamy black lentils', icon: '🫘', image: '/images/dal-makhani.jpg', category: 'Dal' },
    { name: 'Dal Tadka', price: '₹199', desc: 'Yellow lentils with tempering', icon: '🍲', image: '/images/dal-makhani.jpg', category: 'Dal' },
    { name: 'Veg Biryani', price: '₹259', desc: 'Fragrant rice with mixed vegetables', icon: '🍚', image: '/images/veg-biryani.jpg', category: 'Biryani' },
    { name: 'Veg Dum Biryani', price: '₹289', desc: 'Layered vegetable biryani', icon: '🥘', image: '/images/veg-biryani.jpg', category: 'Biryani' },
    { name: 'Malai Kofta', price: '₹299', desc: 'Fried veg balls in creamy gravy', icon: '⚪', image: '/images/paneer-tikka.jpg', category: 'Special' }
  ];

  const drinksItems = [
    { name: 'Red Wine', price: '₹899', desc: 'Premium imported red wine', icon: '🍷', image: '/images/red-wine.jpg', category: 'Wine' },
    { name: 'White Wine', price: '₹849', desc: 'Chilled white wine', icon: '🥂', image: '/images/white-wine.jpg', category: 'Wine' },
    { name: 'Champagne', price: '₹1499', desc: 'Sparkling champagne', icon: '🍾', image: '/images/sparkling-wine.jpg', category: 'Wine' },
    { name: 'Rosé Wine', price: '₹799', desc: 'Light and refreshing rosé', icon: '🍷', image: '/images/rose-wine.jpg', category: 'Wine' },
    { name: 'Fresh Lime Soda', price: '₹79', desc: 'Refreshing lime with soda', icon: '🍋', image: '/images/lime-soda.jpg', category: 'Refreshments' },
    { name: 'Virgin Mojito', price: '₹149', desc: 'Mint and lime mocktail', icon: '🍹', image: '/images/virgin-mojito.jpg', category: 'Refreshments' },
    { name: 'Mango Lassi', price: '₹129', desc: 'Sweet mango yogurt drink', icon: '🥭', image: '/images/mango-lassi.jpg', category: 'Refreshments' },
    { name: 'Rose Sharbat', price: '₹99', desc: 'Traditional rose drink', icon: '🌹', image: '/images/rose-wine.jpg', category: 'Refreshments' },
    { name: 'Masala Chai', price: '₹49', desc: 'Spiced Indian tea', icon: '☕', image: '/images/masala-chai.jpg', category: 'Hot Drinks' },
    { name: 'Filter Coffee', price: '₹69', desc: 'South Indian coffee', icon: '☕', image: '/images/masala-chai.jpg', category: 'Hot Drinks' },
    { name: 'Cold Coffee', price: '₹129', desc: 'Iced coffee with cream', icon: '🧊', image: '/images/cosmopolitan.jpg', category: 'Hot Drinks' },
    { name: 'Cocktail Mojito', price: '₹349', desc: 'Classic mint cocktail', icon: '🍹', image: '/images/mojito.jpg', category: 'Cocktails' },
    { name: 'Margarita', price: '₹399', desc: 'Tangy lime margarita', icon: '🍸', image: '/images/margarita.jpg', category: 'Cocktails' },
    { name: 'Cosmopolitan', price: '₹449', desc: 'Classic cosmopolitan', icon: '🍹', image: '/images/cosmopolitan.jpg', category: 'Cocktails' },
    { name: 'Sangria', price: '₹379', desc: 'Fruity wine cocktail', icon: '🍷', image: '/images/sangria.jpg', category: 'Cocktails' }
  ];

  const cakeItems = [
    { name: 'Chocolate Truffle Cake', price: '₹599', desc: 'Rich Belgian chocolate layered cake', icon: '🎂', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', category: 'Chocolate' },
    { name: 'Black Forest Cake', price: '₹549', desc: 'Classic cake with cherries and cream', icon: '🍰', image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=400', category: 'Chocolate' },
    { name: 'Red Velvet Cake', price: '₹649', desc: 'Velvety cake with cream cheese frosting', icon: '❤️', image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400', category: 'Special' },
    { name: 'Butterscotch Cake', price: '₹499', desc: 'Caramel flavored delight', icon: '🧁', image: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=400', category: 'Special' },
    { name: 'Pineapple Cake', price: '₹449', desc: 'Fresh pineapple cream cake', icon: '🍍', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', category: 'Fruit' },
    { name: 'Mango Cake', price: '₹529', desc: 'Seasonal mango flavored cake', icon: '🥭', image: 'https://images.unsplash.com/photo-1519869325930-281384150729?w=400', category: 'Fruit' },
    { name: 'Strawberry Cake', price: '₹549', desc: 'Fresh strawberry cream cake', icon: '🍓', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400', category: 'Fruit' },
    { name: 'Cheesecake', price: '₹599', desc: 'New York style cheesecake', icon: '🧀', image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400', category: 'Special' },
    { name: 'Tiramisu Cake', price: '₹649', desc: 'Italian coffee flavored cake', icon: '☕', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', category: 'Special' },
    { name: 'Vanilla Sponge Cake', price: '₹399', desc: 'Light and fluffy vanilla cake', icon: '🎂', image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400', category: 'Classic' },
    { name: 'Fruit Cake', price: '₹479', desc: 'Mixed fruit topped cake', icon: '🍇', image: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?w=400', category: 'Fruit' },
    { name: 'Chocolate Lava Cake', price: '₹299', desc: 'Warm cake with molten center', icon: '🌋', image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400', category: 'Chocolate' }
  ];

  const snacksItems = [
    { name: 'Classic Salted Chips', price: '₹49', desc: 'Crispy golden potato chips', icon: '🥔', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400', category: 'Chips' },
    { name: 'Masala Chips', price: '₹59', desc: 'Spicy Indian masala flavored', icon: '🌶️', image: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=400', category: 'Chips' },
    { name: 'Cheese Nachos', price: '₹149', desc: 'Crunchy nachos with cheese dip', icon: '🧀', image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400', category: 'Chips' },
    { name: 'Peri Peri Fries', price: '₹129', desc: 'Spicy peri peri seasoned fries', icon: '🍟', image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=400', category: 'Chips' },
    { name: 'Butter Cookies', price: '₹99', desc: 'Melt in mouth butter cookies', icon: '🍪', image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400', category: 'Biscuits' },
    { name: 'Chocolate Chip Cookies', price: '₹129', desc: 'Loaded with chocolate chips', icon: '🍪', image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400', category: 'Biscuits' },
    { name: 'Oreo Biscuits Pack', price: '₹79', desc: 'Classic cream filled biscuits', icon: '⚫', image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=400', category: 'Biscuits' },
    { name: 'Digestive Biscuits', price: '₹89', desc: 'Healthy whole wheat biscuits', icon: '🍪', image: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?w=400', category: 'Biscuits' },
    { name: 'Cream Biscuits', price: '₹69', desc: 'Vanilla cream filled biscuits', icon: '🍪', image: 'https://images.unsplash.com/photo-1548365328-8c6db3220e4c?w=400', category: 'Biscuits' },
    { name: 'Nachos Grande', price: '₹199', desc: 'Loaded nachos with salsa & cheese', icon: '🌮', image: 'https://images.unsplash.com/photo-1582169296194-e4d644c48063?w=400', category: 'Chips' },
    { name: 'Onion Rings', price: '₹139', desc: 'Crispy battered onion rings', icon: '🧅', image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400', category: 'Chips' },
    { name: 'Mixed Cookies Box', price: '₹249', desc: 'Assorted premium cookies', icon: '🎁', image: 'https://images.unsplash.com/photo-1590080874088-eec64895b423?w=400', category: 'Biscuits' }
  ];

  return (
    <div className="home">
      {/* Welcome Celebration Popup */}
      {showWelcome && (
        <div className="welcome-overlay">
          {/* Crackers */}
          <div className="welcome-crackers-container">
            {welcomeCrackers.map(cracker => (
              <div
                key={cracker.id}
                className="welcome-cracker"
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
          <div className="welcome-firework wf-1">🎆</div>
          <div className="welcome-firework wf-2">🎇</div>
          <div className="welcome-firework wf-3">🎆</div>
          <div className="welcome-firework wf-4">✨</div>
          <div className="welcome-firework wf-5">🎇</div>
          <div className="welcome-firework wf-6">🎊</div>

          {/* Welcome Modal */}
          <div className="welcome-modal">
            <div className="welcome-icon">🍽️</div>
            <div className="welcome-stars">⭐ ⭐ ⭐ ⭐ ⭐</div>
            <h1>Welcome To</h1>
            <h2>Delicious Restaurant</h2>
            <div className="welcome-emojis">🍛 🍗 🥗 🍷 🎉</div>
            <p className="welcome-tagline">Where Every Bite is a Celebration!</p>
            <div className="welcome-features">
              <span>👨‍🍳 Expert Chefs</span>
              <span>🥘 Authentic Cuisine</span>
              <span>⭐ Premium Quality</span>
              <span>🚚 Fast Delivery</span>
            </div>
            <button className="welcome-btn" onClick={() => setShowWelcome(false)}>
              🍴 Let's Explore 🍴
            </button>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification && (
        <div className="cart-notification">
          {notification}
        </div>
      )}
      
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-single-box">
          <div className="master-chef-container">
            <img 
              src="/images/chef-master.jpg" 
              alt="Master Chef Cooking" 
              className="master-chef-image"
            />
          </div>
          <div className="hero-overlay-content">
            <div className="hero-badge">🔥 Authentic Indian Cuisine 🔥</div>
            <h1>
              <span className="word-1">Delicious</span>{' '}
              <span className="word-2">Restaurant</span>
            </h1>
            <h3>✨ Premium Dining Experience ✨</h3>
            <p>
              Indulge in the <span className="highlight">finest culinary masterpieces</span> crafted by our master chefs. 
              Experience authentic flavors, exceptional service, and unforgettable moments.
            </p>
            <div className="hero-buttons">
              <button onClick={handleExploreMenu} className="btn">
                <span className="btn-icon">📋</span> Explore Menu
              </button>
              <a href="/booking" className="btn btn-secondary">
                <span className="btn-icon">🍽️</span> Reserve Table
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2>Why Choose Us</h2>
          <div className="features-grid">
            <div className="feature-card" onClick={handleFeatureClick} style={{ cursor: 'pointer' }}>
              <div className="feature-icon">👨‍🍳</div>
              <h3>Expert Chefs</h3>
              <p>Our experienced chefs create culinary masterpieces using the freshest ingredients</p>
            </div>
            <div className="feature-card" onClick={handleFeatureClick} style={{ cursor: 'pointer' }}>
              <div className="feature-icon">🥘</div>
              <h3>Authentic Cuisine</h3>
              <p>Traditional recipes passed down through generations, prepared with love and care</p>
            </div>
            <div className="feature-card" onClick={handleFeatureClick} style={{ cursor: 'pointer' }}>
              <div className="feature-icon">⭐</div>
              <h3>Premium Quality</h3>
              <p>We use only the highest quality ingredients to ensure the best dining experience</p>
            </div>
            <div className="feature-card" onClick={handleFeatureClick} style={{ cursor: 'pointer' }}>
              <div className="feature-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>Quick and reliable delivery service to bring our delicious food to your doorstep</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="popular-dishes">
        <div className="container">
          <h2>Popular Dishes</h2>
          <div className="dishes-grid">
            <div className="dish-card" onClick={() => setShowBiryaniModal(true)} style={{ cursor: 'pointer' }}>
              <div className="dish-image">🍛</div>
              <h3>Mutton Biryani</h3>
              <p>Aromatic basmati rice with tender mutton pieces</p>
              <span className="price">₹499</span>
              <span className="view-more">👉 View All Biryani Varieties</span>
            </div>
            <div className="dish-card" onClick={() => setShowChickenModal(true)} style={{ cursor: 'pointer' }}>
              <div className="dish-image">🍗</div>
              <h3>Chicken Tikka</h3>
              <p>Grilled chicken marinated in spices and yogurt</p>
              <span className="price">₹379</span>
              <span className="view-more">🍗 Explore Chicken Menu</span>
            </div>
            <div className="dish-card" onClick={() => setShowVegModal(true)} style={{ cursor: 'pointer' }}>
              <div className="dish-image">🥗</div>
              <h3>Mixed Veg Curry</h3>
              <p>Fresh seasonal vegetables in rich curry sauce</p>
              <span className="price">₹299</span>
              <span className="view-more">🥗 Explore Veg Menu</span>
            </div>
            <div className="dish-card drinks-card" onClick={() => setShowDrinksModal(true)} style={{ cursor: 'pointer' }}>
              <div className="dish-image">🍷</div>
              <h3>Wine & Drinks</h3>
              <p>Premium wines, mocktails & refreshing beverages</p>
              <span className="price">₹49+</span>
              <span className="view-more">🍷 Explore Drinks Menu</span>
            </div>
            <div className="dish-card cake-card" onClick={() => setShowCakeModal(true)} style={{ cursor: 'pointer' }}>
              <div className="dish-image">🎂</div>
              <h3>Cakes & Desserts</h3>
              <p>Delicious freshly baked cakes for every occasion</p>
              <span className="price">₹349+</span>
              <span className="view-more">🍰 Explore Cake Menu</span>
            </div>
            <div className="dish-card snacks-card" onClick={() => setShowSnacksModal(true)} style={{ cursor: 'pointer' }}>
              <div className="dish-image">🍪</div>
              <h3>Biscuits & Chips</h3>
              <p>Crunchy snacks, cookies & namkeen varieties</p>
              <span className="price">₹39+</span>
              <span className="view-more">🥨 Explore Snacks Menu</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Dine with Us?</h2>
            <p>Book your table now and experience unforgettable flavors</p>
            <a href="/booking" className="btn">Reserve Your Table</a>
          </div>
        </div>
      </section>

      {/* Biryani Modal */}
      {showBiryaniModal && (
        <div className="modal-overlay modal-fullpage" onClick={() => setShowBiryaniModal(false)}>
          <div className="modal-content modal-fullpage-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowBiryaniModal(false)}>✕</button>
            <div className="modal-header">
              <h2 className="modal-title">🍖 Premium Mutton Collection</h2>
              <p className="modal-subtitle">Tender, Flavorful & Authentic Mutton Delicacies</p>
            </div>

            <div className="mutton-categories">
              <div className="category-section">
                <h3 className="category-title">🍛 Biryani Special</h3>
                <div className="biryani-grid">
                  {biryaniVarieties.filter(item => item.category === 'Biryani').map((biryani, index) => (
                    <div key={index} className="biryani-item">
                      <img src={biryani.image} alt={biryani.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{biryani.name}</h3>
                        <p>{biryani.desc}</p>
                        <span className="biryani-price">{biryani.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(biryani.name, biryani.price, biryani.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title">🌶️ Rich Curries</h3>
                <div className="biryani-grid">
                  {biryaniVarieties.filter(item => item.category === 'Curry').map((biryani, index) => (
                    <div key={index} className="biryani-item">
                      <img src={biryani.image} alt={biryani.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{biryani.name}</h3>
                        <p>{biryani.desc}</p>
                        <span className="biryani-price">{biryani.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(biryani.name, biryani.price, biryani.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title">🍢 Kebabs & Grills</h3>
                <div className="biryani-grid">
                  {biryaniVarieties.filter(item => item.category === 'Kebab' || item.category === 'Grilled' || item.category === 'Dry').map((biryani, index) => (
                    <div key={index} className="biryani-item">
                      <img src={biryani.image} alt={biryani.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{biryani.name}</h3>
                        <p>{biryani.desc}</p>
                        <span className="biryani-price">{biryani.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(biryani.name, biryani.price, biryani.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title">🍲 Hearty Stews</h3>
                <div className="biryani-grid">
                  {biryaniVarieties.filter(item => item.category === 'Stew').map((biryani, index) => (
                    <div key={index} className="biryani-item">
                      <img src={biryani.image} alt={biryani.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{biryani.name}</h3>
                        <p>{biryani.desc}</p>
                        <span className="biryani-price">{biryani.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(biryani.name, biryani.price, biryani.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chicken Menu Modal */}
      {showChickenModal && (
        <div className="modal-overlay modal-fullpage" onClick={() => setShowChickenModal(false)}>
          <div className="modal-content modal-fullpage-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowChickenModal(false)}>✕</button>
            <div className="modal-header">
              <h2 className="modal-title">🍗 Premium Chicken Collection</h2>
              <p className="modal-subtitle">Tender, Juicy & Flavorful Chicken Delicacies</p>
            </div>

            <div className="mutton-categories">
              <div className="category-section">
                <h3 className="category-title chicken-category">🍖 Tandoori & Tikka</h3>
                <div className="biryani-grid">
                  {chickenItems.filter(item => item.category === 'Tikka').map((chicken, index) => (
                    <div key={index} className="biryani-item">
                      <img src={chicken.image} alt={chicken.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{chicken.name}</h3>
                        <p>{chicken.desc}</p>
                        <span className="biryani-price">{chicken.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(chicken.name, chicken.price, chicken.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title chicken-category">🍛 Rich Curries</h3>
                <div className="biryani-grid">
                  {chickenItems.filter(item => item.category === 'Curry').map((chicken, index) => (
                    <div key={index} className="biryani-item">
                      <img src={chicken.image} alt={chicken.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{chicken.name}</h3>
                        <p>{chicken.desc}</p>
                        <span className="biryani-price">{chicken.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(chicken.name, chicken.price, chicken.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title chicken-category">🍚 Biryani Special</h3>
                <div className="biryani-grid">
                  {chickenItems.filter(item => item.category === 'Biryani').map((chicken, index) => (
                    <div key={index} className="biryani-item">
                      <img src={chicken.image} alt={chicken.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{chicken.name}</h3>
                        <p>{chicken.desc}</p>
                        <span className="biryani-price">{chicken.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(chicken.name, chicken.price, chicken.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title chicken-category">🔥 Fries & Kebabs</h3>
                <div className="biryani-grid">
                  {chickenItems.filter(item => item.category === 'Fry' || item.category === 'Kebab').map((chicken, index) => (
                    <div key={index} className="biryani-item">
                      <img src={chicken.image} alt={chicken.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{chicken.name}</h3>
                        <p>{chicken.desc}</p>
                        <span className="biryani-price">{chicken.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(chicken.name, chicken.price, chicken.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Veg Menu Modal */}
      {showVegModal && (
        <div className="modal-overlay modal-fullpage" onClick={() => setShowVegModal(false)}>
          <div className="modal-content modal-fullpage-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowVegModal(false)}>✕</button>
            <div className="modal-header">
              <h2 className="modal-title">🥗 Premium Vegetarian Collection</h2>
              <p className="modal-subtitle">Fresh, Healthy & Delicious Vegetarian Delicacies</p>
            </div>

            <div className="mutton-categories">
              <div className="category-section">
                <h3 className="category-title veg-category">🧀 Paneer Special</h3>
                <div className="biryani-grid">
                  {vegItems.filter(item => item.category === 'Paneer').map((veg, index) => (
                    <div key={index} className="biryani-item">
                      <img src={veg.image} alt={veg.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{veg.name}</h3>
                        <p>{veg.desc}</p>
                        <span className="biryani-price">{veg.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(veg.name, veg.price, veg.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title veg-category">🥘 Veg Curries</h3>
                <div className="biryani-grid">
                  {vegItems.filter(item => item.category === 'Curry').map((veg, index) => (
                    <div key={index} className="biryani-item">
                      <img src={veg.image} alt={veg.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{veg.name}</h3>
                        <p>{veg.desc}</p>
                        <span className="biryani-price">{veg.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(veg.name, veg.price, veg.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title veg-category">🍚 Dal & Biryani</h3>
                <div className="biryani-grid">
                  {vegItems.filter(item => item.category === 'Dal' || item.category === 'Biryani').map((veg, index) => (
                    <div key={index} className="biryani-item">
                      <img src={veg.image} alt={veg.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{veg.name}</h3>
                        <p>{veg.desc}</p>
                        <span className="biryani-price">{veg.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(veg.name, veg.price, veg.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title veg-category">⭐ Chef's Special</h3>
                <div className="biryani-grid">
                  {vegItems.filter(item => item.category === 'Special').map((veg, index) => (
                    <div key={index} className="biryani-item">
                      <img src={veg.image} alt={veg.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{veg.name}</h3>
                        <p>{veg.desc}</p>
                        <span className="biryani-price">{veg.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(veg.name, veg.price, veg.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drinks Modal */}
      {showDrinksModal && (
        <div className="modal-overlay modal-fullpage" onClick={() => setShowDrinksModal(false)}>
          <div className="modal-content modal-fullpage-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowDrinksModal(false)}>✕</button>
            <div className="modal-header">
              <h2 className="modal-title">🍷 Premium Drinks & Wine Collection</h2>
              <p className="modal-subtitle">Refresh yourself with our exquisite selection of beverages</p>
            </div>
            <div className="mutton-categories">
              <div className="category-section">
                <h3 className="category-title drinks-category">🍷 Fine Wines</h3>
                <div className="biryani-grid">
                  {drinksItems.filter(item => item.category === 'Wine').map((drink, index) => (
                    <div key={index} className="biryani-item">
                      <img src={drink.image} alt={drink.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{drink.name}</h3>
                        <p>{drink.desc}</p>
                        <span className="biryani-price">{drink.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(drink.name, drink.price, drink.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title drinks-category">🍹 Cocktails</h3>
                <div className="biryani-grid">
                  {drinksItems.filter(item => item.category === 'Cocktails').map((drink, index) => (
                    <div key={index} className="biryani-item">
                      <img src={drink.image} alt={drink.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{drink.name}</h3>
                        <p>{drink.desc}</p>
                        <span className="biryani-price">{drink.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(drink.name, drink.price, drink.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title drinks-category">🥤 Refreshments & Mocktails</h3>
                <div className="biryani-grid">
                  {drinksItems.filter(item => item.category === 'Refreshments').map((drink, index) => (
                    <div key={index} className="biryani-item">
                      <img src={drink.image} alt={drink.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{drink.name}</h3>
                        <p>{drink.desc}</p>
                        <span className="biryani-price">{drink.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(drink.name, drink.price, drink.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title drinks-category">☕ Hot Drinks</h3>
                <div className="biryani-grid">
                  {drinksItems.filter(item => item.category === 'Hot Drinks').map((drink, index) => (
                    <div key={index} className="biryani-item">
                      <img src={drink.image} alt={drink.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{drink.name}</h3>
                        <p>{drink.desc}</p>
                        <span className="biryani-price">{drink.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(drink.name, drink.price, drink.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cake Modal */}
      {showCakeModal && (
        <div className="modal-overlay modal-fullpage" onClick={() => setShowCakeModal(false)}>
          <div className="modal-content modal-fullpage-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCakeModal(false)}>✕</button>
            <div className="modal-header">
              <h2 className="modal-title">🎂 Delicious Cakes & Desserts</h2>
              <p className="modal-subtitle">Freshly baked cakes for every celebration</p>
            </div>
            <div className="mutton-categories">
              <div className="category-section">
                <h3 className="category-title cake-category">🍫 Chocolate Cakes</h3>
                <div className="biryani-grid">
                  {cakeItems.filter(item => item.category === 'Chocolate').map((cake, index) => (
                    <div key={index} className="biryani-item">
                      <img src={cake.image} alt={cake.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{cake.name}</h3>
                        <p>{cake.desc}</p>
                        <span className="biryani-price">{cake.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(cake.name, cake.price, cake.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title cake-category">🍓 Fruit & Cream Cakes</h3>
                <div className="biryani-grid">
                  {cakeItems.filter(item => item.category === 'Fruit').map((cake, index) => (
                    <div key={index} className="biryani-item">
                      <img src={cake.image} alt={cake.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{cake.name}</h3>
                        <p>{cake.desc}</p>
                        <span className="biryani-price">{cake.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(cake.name, cake.price, cake.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title cake-category">⭐ Special Cakes</h3>
                <div className="biryani-grid">
                  {cakeItems.filter(item => item.category === 'Special').map((cake, index) => (
                    <div key={index} className="biryani-item">
                      <img src={cake.image} alt={cake.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{cake.name}</h3>
                        <p>{cake.desc}</p>
                        <span className="biryani-price">{cake.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(cake.name, cake.price, cake.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Snacks Modal */}
      {showSnacksModal && (
        <div className="modal-overlay modal-fullpage" onClick={() => setShowSnacksModal(false)}>
          <div className="modal-content modal-fullpage-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowSnacksModal(false)}>✕</button>
            <div className="modal-header">
              <h2 className="modal-title">🍪 Biscuits, Chips & Snacks</h2>
              <p className="modal-subtitle">Crunchy delights for your snacking pleasure</p>
            </div>
            <div className="mutton-categories">
              <div className="category-section">
                <h3 className="category-title snacks-category">🥔 Chips & Namkeen</h3>
                <div className="biryani-grid">
                  {snacksItems.filter(item => item.category === 'Chips').map((snack, index) => (
                    <div key={index} className="biryani-item">
                      <img src={snack.image} alt={snack.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{snack.name}</h3>
                        <p>{snack.desc}</p>
                        <span className="biryani-price">{snack.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(snack.name, snack.price, snack.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title snacks-category">🍪 Biscuits & Cookies</h3>
                <div className="biryani-grid">
                  {snacksItems.filter(item => item.category === 'Biscuits').map((snack, index) => (
                    <div key={index} className="biryani-item">
                      <img src={snack.image} alt={snack.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{snack.name}</h3>
                        <p>{snack.desc}</p>
                        <span className="biryani-price">{snack.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(snack.name, snack.price, snack.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="category-section">
                <h3 className="category-title snacks-category">🥨 Crackers & Wafers</h3>
                <div className="biryani-grid">
                  {snacksItems.filter(item => item.category === 'Crackers').map((snack, index) => (
                    <div key={index} className="biryani-item">
                      <img src={snack.image} alt={snack.name} className="biryani-item-image" />
                      <div className="biryani-info">
                        <h3>{snack.name}</h3>
                        <p>{snack.desc}</p>
                        <span className="biryani-price">{snack.price}</span>
                      </div>
                      <button className="add-to-cart-btn" onClick={() => addToCart(snack.name, snack.price, snack.image)}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
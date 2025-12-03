const MenuItem = require('../models/MenuItem');
const mongoose = require('mongoose');

// Sample menu data for demo (when database is not connected)
const sampleMenuData = [
  { 
    id: 1, 
    name: 'Margherita Pizza', 
    category: 'pizza', 
    price: 18.99, 
    description: 'Fresh tomatoes, mozzarella, and basil',
    available: true,
    ingredients: ['tomatoes', 'mozzarella', 'basil', 'pizza dough'],
    allergens: ['gluten', 'dairy']
  },
  { 
    id: 2, 
    name: 'Pepperoni Pizza', 
    category: 'pizza', 
    price: 21.99, 
    description: 'Pepperoni with mozzarella cheese',
    available: true,
    ingredients: ['pepperoni', 'mozzarella', 'pizza sauce', 'pizza dough'],
    allergens: ['gluten', 'dairy', 'pork']
  },
  { 
    id: 3, 
    name: 'Pasta Carbonara', 
    category: 'pasta', 
    price: 16.99, 
    description: 'Creamy pasta with bacon and parmesan',
    available: true,
    ingredients: ['pasta', 'bacon', 'parmesan', 'eggs', 'cream'],
    allergens: ['gluten', 'dairy', 'eggs']
  },
  { 
    id: 4, 
    name: 'Pasta Bolognese', 
    category: 'pasta', 
    price: 17.99, 
    description: 'Traditional meat sauce with pasta',
    available: true,
    ingredients: ['pasta', 'ground beef', 'tomatoes', 'onions', 'herbs'],
    allergens: ['gluten']
  },
  { 
    id: 5, 
    name: 'Grilled Steak', 
    category: 'mains', 
    price: 28.99, 
    description: 'Premium beef with seasonal vegetables',
    available: true,
    ingredients: ['beef sirloin', 'seasonal vegetables', 'herbs', 'garlic'],
    allergens: []
  },
  { 
    id: 6, 
    name: 'Grilled Salmon', 
    category: 'mains', 
    price: 24.99, 
    description: 'Fresh salmon with lemon and herbs',
    available: true,
    ingredients: ['salmon fillet', 'lemon', 'herbs', 'olive oil'],
    allergens: ['fish']
  },
  { 
    id: 7, 
    name: 'Caesar Salad', 
    category: 'salads', 
    price: 12.99, 
    description: 'Crisp lettuce with caesar dressing',
    available: true,
    ingredients: ['romaine lettuce', 'caesar dressing', 'croutons', 'parmesan'],
    allergens: ['gluten', 'dairy', 'eggs']
  },
  { 
    id: 8, 
    name: 'Greek Salad', 
    category: 'salads', 
    price: 13.99, 
    description: 'Fresh vegetables with feta cheese',
    available: true,
    ingredients: ['tomatoes', 'cucumbers', 'olives', 'feta cheese', 'olive oil'],
    allergens: ['dairy']
  },
  { 
    id: 9, 
    name: 'Chocolate Cake', 
    category: 'desserts', 
    price: 8.99, 
    description: 'Rich chocolate cake with cream',
    available: true,
    ingredients: ['chocolate', 'flour', 'eggs', 'butter', 'cream'],
    allergens: ['gluten', 'dairy', 'eggs']
  },
  { 
    id: 10, 
    name: 'Tiramisu', 
    category: 'desserts', 
    price: 9.99, 
    description: 'Classic Italian dessert',
    available: true,
    ingredients: ['ladyfingers', 'mascarpone', 'coffee', 'cocoa', 'eggs'],
    allergens: ['gluten', 'dairy', 'eggs']
  }
];

// Get all menu items
exports.getAllMenuItems = async (req, res) => {
  try {
    const { category } = req.query;
    
    // Check if database is connected
    const isDbConnected = mongoose.connection.readyState === 1;
    
    if (isDbConnected) {
      let query = {};
      if (category && category !== 'all') {
        query.category = category;
      }
      
      const menuItems = await MenuItem.find(query).sort({ category: 1, name: 1 });
      
      // If no items in database, return sample data
      if (menuItems.length === 0) {
        let filteredItems = sampleMenuData;
        if (category && category !== 'all') {
          filteredItems = sampleMenuData.filter(item => item.category === category);
        }
        return res.json({
          success: true,
          data: filteredItems,
          count: filteredItems.length
        });
      }
      
      res.json({
        success: true,
        data: menuItems,
        count: menuItems.length
      });
    } else {
      // Use sample data when database is not connected
      let filteredItems = sampleMenuData;
      if (category && category !== 'all') {
        filteredItems = sampleMenuData.filter(item => item.category === category);
      }
      
      res.json({
        success: true,
        data: filteredItems,
        count: filteredItems.length
      });
    }
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching menu items',
      error: error.message
    });
  }
};

// Get menu item by ID
exports.getMenuItemById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const isDbConnected = mongoose.connection.readyState === 1;
    
    if (isDbConnected) {
      const menuItem = await MenuItem.findById(id);
      
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }
      
      res.json({
        success: true,
        data: menuItem
      });
    } else {
      // Use sample data
      const menuItem = sampleMenuData.find(item => item.id.toString() === id);
      
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }
      
      res.json({
        success: true,
        data: menuItem
      });
    }
  } catch (error) {
    console.error('Error fetching menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching menu item',
      error: error.message
    });
  }
};

// Get menu categories
exports.getCategories = async (req, res) => {
  try {
    const categories = [
      { id: 'all', name: 'All Items' },
      { id: 'pizza', name: 'Pizza' },
      { id: 'pasta', name: 'Pasta' },
      { id: 'mains', name: 'Main Course' },
      { id: 'salads', name: 'Salads' },
      { id: 'desserts', name: 'Desserts' },
      { id: 'beverages', name: 'Beverages' }
    ];
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
};

// Admin: Create new menu item
exports.createMenuItem = async (req, res) => {
  try {
    const { name, category, price, description, image, available, ingredients, allergens } = req.body;
    
    if (!name || !category || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name, category and price are required'
      });
    }
    
    const menuItem = new MenuItem({
      name,
      category,
      price: parseFloat(price),
      description: description || '',
      image: image || '🍽️',
      available: available !== false,
      ingredients: ingredients || [],
      allergens: allergens || []
    });
    
    await menuItem.save();
    
    console.log('Menu item created:', menuItem.name);
    
    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      data: menuItem
    });
  } catch (error) {
    console.error('Error creating menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating menu item',
      error: error.message
    });
  }
};

// Admin: Update menu item
exports.updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Convert price to number if provided
    if (updates.price) {
      updates.price = parseFloat(updates.price);
    }
    
    const menuItem = await MenuItem.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    console.log('Menu item updated:', menuItem.name);
    
    res.json({
      success: true,
      message: 'Menu item updated successfully',
      data: menuItem
    });
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating menu item',
      error: error.message
    });
  }
};

// Admin: Delete menu item
exports.deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    const menuItem = await MenuItem.findByIdAndDelete(id);
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    console.log('Menu item deleted:', menuItem.name);
    
    res.json({
      success: true,
      message: 'Menu item deleted successfully',
      data: menuItem
    });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting menu item',
      error: error.message
    });
  }
};
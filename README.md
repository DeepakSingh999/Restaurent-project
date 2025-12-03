# 🍽️ Delicious Restaurant Website

A complete full-stack restaurant website built with React frontend and Node.js backend.

## 🌟 Features

### Frontend (React)
- **Modern Design**: Clean, responsive UI with mobile-first approach
- **Home Page**: Hero section, features, popular dishes showcase
- **Menu Page**: Filterable menu by categories with add to cart functionality
- **About Page**: Restaurant story, mission, team, and statistics
- **Contact Page**: Contact form with restaurant information
- **Booking Page**: Table reservation system with time slot selection
- **Cart Page**: Shopping cart with quantity controls and order summary
- **Responsive Navigation**: Mobile-friendly hamburger menu

### Backend (Node.js/Express)
- **RESTful API**: Complete API for all restaurant operations
- **Menu Management**: Get menu items, categories, and item details
- **Order System**: Create and manage customer orders
- **Booking System**: Table reservation with availability checking
- **Contact System**: Handle contact form submissions with email notifications
- **Database Integration**: MongoDB integration with fallback to demo data
- **Email Service**: Automated email confirmations and notifications

## 🛠️ Tech Stack

### Frontend
- React 18
- React Router DOM
- Axios for API calls
- CSS3 with Flexbox/Grid
- Google Fonts (Poppins)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication ready
- Nodemailer for emails
- CORS enabled
- Express Validator

## 📁 Project Structure

```
Restaurent Project/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js/css
│   │   │   └── Footer.js/css
│   │   ├── pages/
│   │   │   ├── Home.js/css
│   │   │   ├── Menu.js/css
│   │   │   ├── About.js/css
│   │   │   ├── Contact.js/css
│   │   │   ├── Cart.js/css
│   │   │   └── Booking.js/css
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── backend/
    ├── controllers/
    │   ├── menuController.js
    │   ├── orderController.js
    │   ├── bookingController.js
    │   └── contactController.js
    ├── models/
    │   ├── MenuItem.js
    │   ├── Order.js
    │   ├── Booking.js
    │   └── Contact.js
    ├── routes/
    │   ├── menuRoutes.js
    │   ├── orderRoutes.js
    │   ├── bookingRoutes.js
    │   └── contactRoutes.js
    ├── server.js
    ├── .env
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (optional - project works with sample data)

### Installation

1. **Clone the project structure** (already created for you)

2. **Install Backend Dependencies**
   ```bash
   cd \"Restaurent Project/backend\"
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd \"../frontend\"
   npm install
   ```

4. **Configure Environment Variables**
   
   In the backend folder, update the `.env` file:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/restaurant_db
   JWT_SECRET=your_super_secret_jwt_key_here
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   CLIENT_URL=http://localhost:3000
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd \"Restaurent Project/backend\"
   npm start
   # or for development with auto-reload:
   npm run dev
   ```
   Backend will run on http://localhost:5000

2. **Start the Frontend**
   ```bash
   cd \"Restaurent Project/frontend\"
   npm start
   ```
   Frontend will run on http://localhost:3000

## 🔗 API Endpoints

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/categories` - Get menu categories
- `GET /api/menu/:id` - Get menu item by ID

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/status` - Update order status

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get all bookings (admin)
- `GET /api/bookings/available-slots` - Get available time slots
- `GET /api/bookings/:id` - Get booking by ID/confirmation code
- `PUT /api/bookings/:id/cancel` - Cancel booking

### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get all messages (admin)
- `POST /api/contact/:id/reply` - Reply to message

## 🎨 Design Features

- **Color Scheme**: Orange (#ff6b35) primary with neutral grays
- **Typography**: Poppins font family for modern look
- **Layout**: Flexbox and CSS Grid for responsive design
- **Icons**: Emoji icons for visual appeal
- **Animations**: Hover effects and smooth transitions
- **Mobile First**: Responsive design with hamburger menu

## 📱 Pages Overview

1. **Home**: Welcome section, features, popular dishes, CTA
2. **Menu**: Categorized food items with filtering
3. **About**: Restaurant story, mission, team, statistics
4. **Contact**: Contact form, info, map placeholder
5. **Booking**: Table reservation with date/time selection
6. **Cart**: Order management with quantity controls

## 🔧 Development Features

- **Demo Mode**: Works without database using sample data
- **Error Handling**: Comprehensive error responses
- **Validation**: Input validation on both frontend and backend
- **Email Integration**: Automated confirmations (configurable)
- **CORS**: Enabled for cross-origin requests
- **Environment Config**: Flexible configuration via .env

## 📝 Customization

### Adding New Menu Items
Update the `sampleMenuData` array in `menuController.js` or add to MongoDB.

### Styling
Modify the CSS files in each component's folder.

### Email Templates
Update email templates in `contactController.js` and `bookingController.js`.

### Business Hours
Modify time slots in `bookingController.js` and `Booking.js`.

## 🚀 Deployment Ready

The project is configured for easy deployment:
- Environment variables for different environments
- Production-ready error handling
- Optimized for both development and production
- Database optional (demo mode available)

## 📞 Support

This is a complete restaurant website template ready for customization and deployment. All core features are implemented and working!

---

**Happy Coding! 🚀**
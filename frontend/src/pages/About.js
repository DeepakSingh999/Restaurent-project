import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about">
      <div className="container">
        <div className="about-header">
          <h1>About Us</h1>
          <p>Discover our story, passion, and commitment to excellence</p>
        </div>

        <section className="about-story">
          <div className="story-content">
            <div className="story-text">
              <h2>Our Story</h2>
              <p>
                Founded in 1995, Delicious Restaurant has been serving authentic and delectable 
                cuisine for over 25 years. What started as a small family-owned establishment 
                has grown into one of the city's most beloved dining destinations.
              </p>
              <p>
                Our passion for food and commitment to quality ingredients has remained unchanged 
                since day one. Every dish we serve tells a story of tradition, innovation, and 
                the love we put into our craft.
              </p>
            </div>
            <div className="story-image">
              <img src="/images/restaurant-interior.jpg" alt="Our Restaurant Interior" className="restaurant-img" />
            </div>
          </div>
        </section>

        <section className="about-mission">
          <h2>Our Mission</h2>
          <div className="mission-grid">
            <div className="mission-card">
              <div className="mission-icon">🌟</div>
              <h3>Quality First</h3>
              <p>We use only the finest ingredients sourced from local suppliers to ensure the highest quality in every dish.</p>
            </div>
            <div className="mission-card">
              <div className="mission-icon">❤️</div>
              <h3>Customer Satisfaction</h3>
              <p>Our customers are at the heart of everything we do. We strive to exceed expectations with every visit.</p>
            </div>
            <div className="mission-card">
              <div className="mission-icon">🌱</div>
              <h3>Sustainability</h3>
              <p>We are committed to sustainable practices and supporting our local community and environment.</p>
            </div>
          </div>
        </section>

        <section className="about-team">
          <h2>Meet Our Team</h2>
          <div className="team-grid">
            <div className="team-member">
              <div className="member-photo">👨‍🍳</div>
              <h3>Chef Marco Rodriguez</h3>
              <p>Head Chef</p>
              <span>20+ years of culinary experience</span>
            </div>
            <div className="team-member">
              <div className="member-photo">👩‍🍳</div>
              <h3>Chef Sarah Johnson</h3>
              <p>Pastry Chef</p>
              <span>Specializes in artisanal desserts</span>
            </div>
            <div className="team-member">
              <div className="member-photo">👨‍💼</div>
              <h3>Deepak Singh</h3>
              <p>Restaurant Manager</p>
              <span>Ensures exceptional service</span>
            </div>
          </div>
        </section>

        <section className="about-stats">
          <div className="stats-grid">
            <div className="stat-item">
              <h3>25+</h3>
              <p>Years of Excellence</p>
            </div>
            <div className="stat-item">
              <h3>50k+</h3>
              <p>Happy Customers</p>
            </div>
            <div className="stat-item">
              <h3>100+</h3>
              <p>Signature Dishes</p>
            </div>
            <div className="stat-item">
              <h3>4.8</h3>
              <p>Average Rating</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
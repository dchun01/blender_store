import React from 'react';
import { useNavigate } from 'react-router-dom';
import '@styles/home.css';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="home-container">
            <div className="home-content">
                <h1>Blender Store</h1>
                <p>A full-stack e-commerce platform for digital assets built with React, AWS Lambda, DynamoDB, and Cognito authentication.</p>
                <p>Features include user registration, shopping cart, checkout process, email notifications, and secure digital asset downloads.</p>
                <button 
                    className="browse-store-btn"
                    onClick={() => navigate('/store')}
                >
                    Browse Store
                </button>
            </div>
        </div>
    );
}

export default Home;
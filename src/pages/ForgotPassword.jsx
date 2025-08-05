import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SignIn from '../components/sign_in/SignIn';
import '../styles/forgot-password.css';

const ForgotPassword = () => {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [showSignInModal, setShowSignInModal] = useState(false);

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Clear previous messages
        setError('');
        setMessage('');
        
        // Validate email
        if (!email.trim()) {
            setError('Email address is required');
            return;
        }
        
        if (!validateEmail(email)) {
            setError('Please enter a valid email address');
            return;
        }

        setIsLoading(true);

        try {
            await forgotPassword(email.trim());
            
            setIsSuccess(true);
            setMessage('Password reset instructions have been sent to your email address. Please check your inbox and follow the instructions to reset your password.');
            setEmail(''); // Clear the form
            
        } catch (err) {
            console.error('Forgot password error:', err);
            
            // Handle specific Cognito errors
            if (err.code === 'UserNotFoundException') {
                setError('No account found with this email address');
            } else if (err.code === 'InvalidParameterException') {
                setError('Please enter a valid email address');
            } else if (err.code === 'LimitExceededException') {
                setError('Too many requests. Please try again later');
            } else if (err.code === 'TooManyRequestsException') {
                setError('Too many password reset attempts. Please try again later');
            } else {
                setError('Failed to send password reset email. Please try again');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailChange = (e) => {
        setEmail(e.target.value);
        // Clear error when user starts typing
        if (error) {
            setError('');
        }
        // Clear success state when user starts typing again
        if (isSuccess) {
            setIsSuccess(false);
            setMessage('');
        }
    };

    return (
        <div className="forgot-password-container">
            <div className="forgot-password-card">
                <div className="forgot-password-header">
                    <h1>Forgot Password</h1>
                    <p>Enter your email address and we'll send you instructions to reset your password.</p>
                </div>

                {message && (
                    <div className={`message ${isSuccess ? 'success-message' : 'info-message'}`}>
                        {message}
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {!isSuccess && (
                    <form onSubmit={handleSubmit} className="forgot-password-form">
                        <div className="form-group">
                            <label htmlFor="email">Email Address *</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={handleEmailChange}
                                placeholder="Enter your email address"
                                className={error ? 'error' : ''}
                                disabled={isLoading}
                                autoFocus
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="reset-password-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Sending...' : 'Send Reset Instructions'}
                        </button>
                    </form>
                )}

                <div className="forgot-password-footer">
                    <p>
                        Remember your password? {' '}
                        <button 
                            onClick={() => setShowSignInModal(true)}
                            className="back-to-signin-link"
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                        >
                            Back to Sign In
                        </button>
                    </p>
                    
                    {isSuccess && (
                        <div className="success-actions">
                            <p>Already have a reset code?</p>
                            <Link 
                                to={`/reset-password?email=${encodeURIComponent(email)}`}
                                className="try-again-btn"
                                style={{ textDecoration: 'none', display: 'inline-block' }}
                            >
                                Enter Reset Code
                            </Link>
                            <p style={{ marginTop: '1rem' }}>Didn't receive the email?</p>
                            <button 
                                onClick={() => {
                                    setIsSuccess(false);
                                    setMessage('');
                                    setEmail('');
                                }}
                                className="try-again-btn"
                            >
                                Try Again
                            </button>
                        </div>
                    )}
                </div>
            </div>
            
            <SignIn
                open={showSignInModal}
                onOpenChange={setShowSignInModal}
            />
        </div>
    );
};

export default ForgotPassword;
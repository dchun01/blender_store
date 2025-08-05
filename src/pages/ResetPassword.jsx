import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SignIn from '../components/sign_in/SignIn';
import '../styles/reset-password.css';

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { confirmPasswordReset } = useAuth();
    
    const [formData, setFormData] = useState({
        email: searchParams.get('email') || '',
        code: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [showSignInModal, setShowSignInModal] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email address is required';
        }

        if (!formData.code.trim()) {
            newErrors.code = 'Reset code is required';
        } else if (!/^\d{6}$/.test(formData.code.trim())) {
            newErrors.code = 'Reset code must be 6 digits';
        }

        if (!formData.newPassword) {
            newErrors.newPassword = 'New password is required';
        } else if (formData.newPassword.length < 8) {
            newErrors.newPassword = 'Password must be at least 8 characters long';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your new password';
        } else if (formData.newPassword !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear specific error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        setErrors({});

        try {
            await confirmPasswordReset(
                formData.email.trim(),
                formData.code.trim(),
                formData.newPassword
            );
            
            setIsSuccess(true);
            
        } catch (err) {
            console.error('Password reset error:', err);
            
            // Handle specific Cognito errors
            if (err.code === 'CodeMismatchException') {
                setErrors({ code: 'Invalid or incorrect reset code' });
            } else if (err.code === 'ExpiredCodeException') {
                setErrors({ code: 'Reset code has expired. Please request a new one' });
            } else if (err.code === 'UserNotFoundException') {
                setErrors({ email: 'No account found with this email address' });
            } else if (err.code === 'InvalidPasswordException') {
                setErrors({ newPassword: 'Password does not meet requirements' });
            } else if (err.code === 'LimitExceededException') {
                setErrors({ general: 'Too many attempts. Please try again later' });
            } else {
                setErrors({ general: 'Failed to reset password. Please try again' });
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="reset-password-container">
                <div className="reset-password-card">
                    <div className="success-content">
                        <div className="success-icon">✅</div>
                        <h1>Password Reset Successful!</h1>
                        <p>Your password has been successfully reset. You can now sign in with your new password.</p>
                        <button 
                            onClick={() => setShowSignInModal(true)}
                            className="signin-now-btn"
                        >
                            Sign In Now
                        </button>
                        <p style={{ marginTop: '1rem' }}>
                            <Link to="/home" className="back-to-signin-link">
                                Return to Home
                            </Link>
                        </p>
                    </div>
                </div>
                
                <SignIn
                    open={showSignInModal}
                    onOpenChange={setShowSignInModal}
                />
            </div>
        );
    }

    return (
        <div className="reset-password-container">
            <div className="reset-password-card">
                <div className="reset-password-header">
                    <h1>Reset Your Password</h1>
                    <p>Enter the 6-digit code sent to your email and create a new password.</p>
                </div>

                {errors.general && (
                    <div className="error-message">
                        {errors.general}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="reset-password-form">
                    <div className="form-group">
                        <label htmlFor="email">Email Address *</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Enter your email address"
                            className={errors.email ? 'error' : ''}
                            disabled={isLoading}
                            required
                        />
                        {errors.email && (
                            <span className="field-error">{errors.email}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="code">Reset Code *</label>
                        <input
                            type="text"
                            id="code"
                            name="code"
                            value={formData.code}
                            onChange={handleInputChange}
                            placeholder="Enter 6-digit code"
                            className={errors.code ? 'error' : ''}
                            disabled={isLoading}
                            maxLength="6"
                            pattern="[0-9]{6}"
                            required
                        />
                        {errors.code && (
                            <span className="field-error">{errors.code}</span>
                        )}
                        <small className="field-hint">
                            Check your email for the 6-digit reset code
                        </small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="newPassword">New Password *</label>
                        <input
                            type="password"
                            id="newPassword"
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleInputChange}
                            placeholder="Enter new password"
                            className={errors.newPassword ? 'error' : ''}
                            disabled={isLoading}
                            required
                        />
                        {errors.newPassword && (
                            <span className="field-error">{errors.newPassword}</span>
                        )}
                        <small className="field-hint">
                            Must be at least 8 characters long
                        </small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm New Password *</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="Confirm new password"
                            className={errors.confirmPassword ? 'error' : ''}
                            disabled={isLoading}
                            required
                        />
                        {errors.confirmPassword && (
                            <span className="field-error">{errors.confirmPassword}</span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="reset-password-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Resetting Password...' : 'Reset Password'}
                    </button>
                </form>

                <div className="reset-password-footer">
                    <p>
                        Didn't receive the code? {' '}
                        <Link to="/forgot-password" className="resend-link">
                            Send new code
                        </Link>
                    </p>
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
                </div>
            </div>
            
            <SignIn
                open={showSignInModal}
                onOpenChange={setShowSignInModal}
            />
        </div>
    );
};

export default ResetPassword;
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/account-settings.css';

const AccountSettings = () => {
    const { user, changePassword } = useAuth();
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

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
        
        // Clear success message when user starts typing
        if (successMessage) {
            setSuccessMessage('');
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.currentPassword) {
            newErrors.currentPassword = 'Current password is required';
        }

        if (!formData.newPassword) {
            newErrors.newPassword = 'New password is required';
        } else if (formData.newPassword.length < 8) {
            newErrors.newPassword = 'New password must be at least 8 characters long';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your new password';
        } else if (formData.newPassword !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (formData.currentPassword === formData.newPassword) {
            newErrors.newPassword = 'New password must be different from current password';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        setErrors({});

        try {
            await changePassword(formData.currentPassword, formData.newPassword);
            
            // Success - clear form and show success message
            setFormData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
            setSuccessMessage('Password changed successfully!');
            
        } catch (error) {
            console.error('Password change error:', error);
            
            // Handle specific error types
            if (error.code === 'NotAuthorizedException') {
                setErrors({ currentPassword: 'Current password is incorrect' });
            } else if (error.code === 'InvalidPasswordException') {
                setErrors({ newPassword: 'Password does not meet requirements' });
            } else {
                setErrors({ general: 'Failed to change password. Please try again.' });
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Show sign-in message if user is not authenticated
    if (!user) {
        return (
            <div className="account-settings-container">
                <div className="account-settings-header">
                    <h1>Account Settings</h1>
                </div>
                <div className="auth-required">
                    <h2>Sign In Required</h2>
                    <p>You need to be signed in to access account settings.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="account-settings-container">
            <div className="account-settings-header">
                <h1>Account Settings</h1>
                <p>Manage your account preferences</p>
            </div>

            <div className="settings-content">
                <div className="settings-section">
                    <h2>Account Information</h2>
                    <div className="user-info">
                        <div className="info-item">
                            <label>Email Address</label>
                            <span className="info-value">{user.email || 'Not available'}</span>
                        </div>
                        <div className="info-item">
                            <label>Account Status</label>
                            <span className="info-value status-active">Active</span>
                        </div>
                    </div>
                </div>

                <div className="settings-section">
                    <h2>Change Password</h2>
                    <form onSubmit={handleSubmit} className="password-change-form">
                        {errors.general && (
                            <div className="error-message general-error">
                                {errors.general}
                            </div>
                        )}
                        
                        {successMessage && (
                            <div className="success-message">
                                {successMessage}
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="currentPassword">Current Password *</label>
                            <input
                                type="password"
                                id="currentPassword"
                                name="currentPassword"
                                value={formData.currentPassword}
                                onChange={handleInputChange}
                                className={errors.currentPassword ? 'error' : ''}
                                disabled={isLoading}
                            />
                            {errors.currentPassword && (
                                <span className="error-message">{errors.currentPassword}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="newPassword">New Password *</label>
                            <input
                                type="password"
                                id="newPassword"
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleInputChange}
                                className={errors.newPassword ? 'error' : ''}
                                disabled={isLoading}
                            />
                            {errors.newPassword && (
                                <span className="error-message">{errors.newPassword}</span>
                            )}
                            <small className="field-hint">
                                Password must be at least 8 characters long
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
                                className={errors.confirmPassword ? 'error' : ''}
                                disabled={isLoading}
                            />
                            {errors.confirmPassword && (
                                <span className="error-message">{errors.confirmPassword}</span>
                            )}
                        </div>

                        <div className="form-actions">
                            <button
                                type="submit"
                                className="change-password-btn"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Changing Password...' : 'Change Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AccountSettings;
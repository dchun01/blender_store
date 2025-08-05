import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CognitoUser, CognitoUserPool } from 'amazon-cognito-identity-js';
import config from '../config.json';
import '../styles/verify-account.css';

const { UserPoolId, ClientId } = config.COGNITO;
const userPool = new CognitoUserPool({ UserPoolId, ClientId });

const VerifyAccount = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const username = searchParams.get('u');
    const verificationCode = searchParams.get('c');

    useEffect(() => {
        if (!username || !verificationCode) {
            setStatus('error');
            setMessage('Invalid verification link. Missing username or verification code.');
            setIsLoading(false);
            return;
        }

        verifyAccount();
    }, [username, verificationCode]);

    const verifyAccount = async () => {
        try {
            setIsLoading(true);
            setStatus('verifying');
            setMessage('Verifying your account...');

            const cognitoUser = new CognitoUser({
                Username: username,
                Pool: userPool
            });

            // Confirm the user registration
            const result = await new Promise((resolve, reject) => {
                cognitoUser.confirmRegistration(verificationCode, true, (err, result) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    resolve(result);
                });
            });

            console.log('Verification successful:', result);
            setStatus('success');
            setMessage('Your account has been successfully verified! You can now sign in.');

        } catch (error) {
            console.error('Verification error:', error);
            setStatus('error');
            
            // Handle specific Cognito errors
            if (error.code === 'CodeMismatchException') {
                setMessage('Invalid verification code. Please check the link in your email.');
            } else if (error.code === 'ExpiredCodeException') {
                setMessage('Verification code has expired. Please request a new verification email.');
            } else if (error.code === 'UserNotFoundException') {
                setMessage('User not found. Please check the username in the verification link.');
            } else if (error.code === 'AliasExistsException') {
                setMessage('This account has already been verified. You can sign in now.');
                setStatus('success');
            } else {
                setMessage(error.message || 'Verification failed. Please try again or contact support.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="verify-account-container">
            <div className="verify-account-card">
                {status === 'verifying' && (
                    <div className="verify-content">
                        <div className="verify-spinner">⏳</div>
                        <h1>Verifying Your Account</h1>
                        <p>{message}</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="verify-content success">
                        <div className="verify-icon success">✅</div>
                        <h1>Account Verified!</h1>
                        <p>{message}</p>
                        <div className="verify-actions">
                            <button 
                                onClick={() => navigate('/home')}
                                className="primary-btn"
                            >
                                Continue to Store
                            </button>
                        </div>
                    </div>
                )}

                {status === 'error' && (
                    <div className="verify-content error">
                        <div className="verify-icon error">❌</div>
                        <h1>Verification Failed</h1>
                        <p>{message}</p>
                        <div className="verify-actions">
                            <button 
                                onClick={() => navigate('/home')}
                                className="secondary-btn"
                            >
                                Return to Home
                            </button>
                            <button 
                                onClick={() => window.location.reload()}
                                className="primary-btn"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyAccount;
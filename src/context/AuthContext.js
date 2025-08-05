import React, { createContext, useState, useEffect, useContext } from 'react';
import AuthService from '../services/AuthService';
export const AuthContext = createContext();

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};


export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null);
    const [userId, setUserId] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount, try to load an existing session
    useEffect(() => {
        AuthService.getSession()
            .then(sess => {
                setSession(sess);
                // Extract user ID and email from session
                if (sess && sess.isValid()) {
                    const accessToken = sess.getAccessToken();
                    const idToken = sess.getIdToken();
                    
                    // Debug: log token payloads to see what's available
                    console.log('Access Token payload:', accessToken.payload);
                    console.log('ID Token payload:', idToken.payload);
                    
                    setUserId(accessToken.payload.sub);
                    setUser({
                        email: idToken.payload.email || accessToken.payload.email || 'Email not available',
                        username: accessToken.payload.username || accessToken.payload['cognito:username'] || idToken.payload['cognito:username']
                    });
                }
            })
            .catch(() => {
                setSession(null);
                setUserId(null);
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const login = async (username, password) => {
        try {
            const sess = await AuthService.signIn(username, password);
            setSession(sess);
            // Extract user ID and email from session
            if (sess && sess.isValid()) {
                const accessToken = sess.getAccessToken();
                const idToken = sess.getIdToken();
                setUserId(accessToken.payload.sub);
                setUser({
                    email: idToken.payload.email || accessToken.payload.email,
                    username: accessToken.payload.username || accessToken.payload['cognito:username'] || idToken.payload['cognito:username']
                });
            }
            return sess;
        } catch (err) {
            throw err; // Let UI show error
        }
    };
    
    const logout = async () => {
        try {
            await AuthService.signOut();
        } finally {
            setSession(null);
            setUserId(null);
            setUser(null);
        }
    };

    const changePassword = async (oldPassword, newPassword) => {
        try {
            await AuthService.changePassword(oldPassword, newPassword);
        } catch (err) {
            throw err; // Let UI show error
        }
    };

    const forgotPassword = async (email) => {
        try {
            await AuthService.forgotPassword(email);
        } catch (err) {
            throw err; // Let UI show error
        }
    };

    const confirmPasswordReset = async (email, code, newPassword) => {
        try {
            await AuthService.confirmPasswordReset(email, code, newPassword);
        } catch (err) {
            throw err; // Let UI show error
        }
    };

    const signUp = async (username, password, email) => {
        try {
            const result = await AuthService.signUp(username, password, email);
            return result;
        } catch (err) {
            throw err; // Let UI show error
        }
    };

    return (
        <AuthContext.Provider value={{ session, userId, user, loading, login, logout, changePassword, forgotPassword, confirmPasswordReset, signUp }}>
            {children}
        </AuthContext.Provider>
    );
};
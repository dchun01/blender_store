// // src/services/AuthService.js
// import {
//     CognitoUserPool,
//     CognitoUser,
//     AuthenticationDetails
// } from 'amazon-cognito-identity-js';

// const poolData = {
//     UserPoolId: 'us-east-1_SRE7vtnB4',
//     ClientId: '3rq64art5p10kerj9o07barv9p'
// };
// const userPool = new CognitoUserPool(poolData);

// function signIn(username, password) {
//     return new Promise((resolve, reject) => {
//         const authDetails = new AuthenticationDetails({ Username: username, Password: password });
//         const user = new CognitoUser({ Username: username, Pool: userPool });
//         user.authenticateUser(authDetails, {
//             onSuccess: session => resolve(session),
//             onFailure: err => reject(err),
//         });
//     });
// }

// function getSession() {
//     return new Promise((resolve, reject) => {
//         const user = userPool.getCurrentUser();
//         if (!user) return reject(new Error('No user logged in'));
//         user.getSession((err, session) => {
//             if (err) return reject(err);
//             if (!session.isValid()) return reject(new Error('Session is expired'));
//             resolve(session);
//         });
//     });
// }

// function refreshSession() {
//     return new Promise((resolve, reject) => {
//         const user = userPool.getCurrentUser();
//         if (!user) return reject(new Error('No user to refresh'));
//         user.getSession((err, session) => {
//             if (err) return reject(err);
//             const refreshToken = session.getRefreshToken();
//             user.refreshSession(refreshToken, (err, newSession) => {
//                 if (err) return reject(err);
//                 resolve(newSession);
//             });
//         });
//     });
// }

// function signOut() {
//     const user = userPool.getCurrentUser();
//     if (user) user.signOut();
// }

// // Export a singleton object
// export default {
//     signIn,
//     getSession,
//     refreshSession,
//     signOut
// };


// // src/services/AuthService.js
// import axios from "axios";
// import config from '../config.json';

// const API = axios.create({ baseURL: config.API_URL });

// const AuthService = {
//     signIn: (username, password) =>
//         API.post("/auth/login", { username, password }).then(res => res.data),

//     getSession: () =>
//         API.get("/auth/session").then(res => res.data),

//     signOut: () =>
//         API.post("/auth/logout").then(res => res.data),
// };

// export default AuthService;



import {
    CognitoUserPool,
    CognitoUser,
    AuthenticationDetails
} from 'amazon-cognito-identity-js';
import config from '../config.json';
const { UserPoolId, ClientId } = config.COGNITO;
const userPool = new CognitoUserPool({ UserPoolId, ClientId });

function _getUser() {
    return userPool.getCurrentUser();
}

const AuthService = {
    // 1) Sign in (stores tokens in localStorage by default)
    signIn: (username, password) =>
        new Promise((resolve, reject) => {
            const authDetails = new AuthenticationDetails({
                Username: username,
                Password: password
            });

            const user = new CognitoUser({ Username: username, Pool: userPool });
            user.authenticateUser(authDetails, {
                onSuccess: session => resolve(session),
                onFailure: err => reject(err),
            });
        }),

    // 2) Get current session (or error if none / expired)
    getSession: () =>
        new Promise((resolve, reject) => {
            const user = _getUser();
            if (!user) return reject(new Error('No user logged in'));

            user.getSession((err, session) => {
                if (err) return reject(err);
                if (!session.isValid()) return reject(new Error('Session expired'));
                resolve(session);
            });
        }),

    // 3) Refresh tokens without re‑prompting for username/password
    refreshSession: () =>
        new Promise((resolve, reject) => {
            const user = _getUser();
            if (!user) return reject(new Error('No user to refresh'));

            user.getSession((err, session) => {
                if (err) return reject(err);
                const refreshToken = session.getRefreshToken();
                user.refreshSession(refreshToken, (err, newSession) => {
                    if (err) return reject(err);
                    resolve(newSession);
                });
            });
        }),

    // 4) Sign out (clears tokens from storage)
    signOut: () => {
        const user = _getUser();
        if (user) user.signOut();
    },

    // 5) Get current user ID from session
    getUserId: () =>
        new Promise((resolve, reject) => {
            const user = _getUser();
            if (!user) return reject(new Error('No user logged in'));

            user.getSession((err, session) => {
                if (err) return reject(err);
                if (!session.isValid()) return reject(new Error('Session expired'));
                
                // Extract user ID from the session's access token
                const accessToken = session.getAccessToken();
                const userId = accessToken.payload.sub; // 'sub' is the user ID in Cognito
                resolve(userId);
            });
        }),

    // 6) Change password
    changePassword: (oldPassword, newPassword) =>
        new Promise((resolve, reject) => {
            const user = _getUser();
            if (!user) return reject(new Error('No user logged in'));

            user.getSession((err, session) => {
                if (err) return reject(err);
                if (!session.isValid()) return reject(new Error('Session expired'));
                
                user.changePassword(oldPassword, newPassword, (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                });
            });
        }),

    // 7) Forgot password - send reset code to email
    forgotPassword: (username) =>
        new Promise((resolve, reject) => {
            const user = new CognitoUser({ Username: username, Pool: userPool });
            
            user.forgotPassword({
                onSuccess: (data) => {
                    resolve(data);
                },
                onFailure: (err) => {
                    reject(err);
                }
            });
        }),

    // 8) Confirm password reset with code
    confirmPasswordReset: (username, code, newPassword) =>
        new Promise((resolve, reject) => {
            const user = new CognitoUser({ Username: username, Pool: userPool });
            
            user.confirmPassword(code, newPassword, {
                onSuccess: (result) => {
                    resolve(result);
                },
                onFailure: (err) => {
                    reject(err);
                }
            });
        }),

    // 9) Sign up new user
    signUp: (username, password, email) =>
        new Promise((resolve, reject) => {
            const attributeList = [
                {
                    Name: 'email',
                    Value: email
                }
            ];

            userPool.signUp(username, password, attributeList, null, (err, result) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(result);
            });
        }),
};

export default AuthService;
import React, { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '@styles/horizontal_navigation.css';
import ProfileButton from '../profile_button/ProfileButton';
import SignIn from '../sign_in/SignIn';
import CreateAccount from '../create_account/CreateAccount';
import ShoppingCart from '../shopping_cart/ShoppingCart';


import { AuthContext } from '../../context/AuthContext';

export default function HorizontalNavigation() {
    const { pathname } = useLocation();
    const active = (path, exact = false) => exact ? pathname === path : pathname.startsWith(path);
    const [modal, setModal] = useState(null);


    const { session, loading, logout, user } = useContext(AuthContext);
    const username =
        session?.getIdToken?.().payload?.['cognito:username'] ||
        session?.idToken?.payload?.username ||
        null;

    return (<>
        <header className="navbar header">
            <div className="title">
                Blender Store
            </div>
            <nav className="navbar__links">
                <Link to="/home" className={active('/home', true) && 'active'}>Home</Link>
                <Link to="/store" className={active('/store') && 'active'}>Store</Link>

                {/* <div role="button" className='sign-up-button' onClick={() => setModal('signin')}>
                    Sign In
                </div> */}

                {loading ? (
                    // While we’re checking session on app start…
                    <div className="nav-placeholder">…</div>
                ) : session ? (
                    // If signed in, show username + sign out
                    <>

                        <Link to="/orders" className={active('/orders') && 'active'}>Orders</Link>
                        <ShoppingCart />
                        <ProfileButton user={{ name: username, email: user?.email }} onLogout={logout} />
                    </>
                ) : (
                    // If not signed in, show your “Sign In” trigger
                    <div
                        role="button"
                        className="sign-up-button"
                        onClick={() => setModal('signin')}
                    >
                        Sign In
                    </div>
                )}
            </nav>

        </header>

        <SignIn
            onCreateAccount={() => { setModal('signup') }}
            open={modal === 'signin'}
            onOpenChange={(open) => !open && setModal(null)}
        />
        <CreateAccount
            open={modal === 'signup'}
            onOpenChange={(open) => !open && setModal(null)}
        />
    </>
    );
}

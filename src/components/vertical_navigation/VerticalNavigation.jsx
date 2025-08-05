import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '@styles/vertical_navigation.css';

export default function VerticalNavigation() {
    const { pathname } = useLocation();
    const active = (path) => pathname.startsWith(path);
    return (
        <header className="navbar sidebar">
            <nav className="navbar__links">
                <Link to="/store/materials" className={active("/store/materials") ? "active" : ""}>Materials</Link>
                <Link to="/store/tools" className={active("/store/tools") ? "active" : ""}>Tools</Link>
                <Link to="/store/miscellaneous" className={active("/store/miscellaneous") ? "active" : ""}>Miscellaneous</Link>
            </nav>
        </header>
    );
}

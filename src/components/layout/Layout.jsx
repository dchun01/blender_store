import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import VerticalNavigation from '../vertical_navigation/VerticalNavigation';
import HorizontalNavigation from '../horizontal_navigation/HorizontalNavigation';

import '@styles/layout.css';

export default function Layout() {
    const { pathname } = useLocation();
    // Show sidebar for both store and product pages
    const showSidebar = pathname.startsWith("/store") || pathname.startsWith("/product");

    return (
        <div className={`site-grid${showSidebar ? '' : ' no-sidebar'}`}>
            <HorizontalNavigation />
            {showSidebar && <VerticalNavigation />}
            <main className="site-main">
                <Outlet />
            </main>
        </div>
    );
}

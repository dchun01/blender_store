import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import '@styles/tokens.css';
import '@styles/app.css';
import '@styles/fonts.css';
import '@styles/content.css';
import '@styles/experience.css';
import '@styles/portfolio.css';
import '@styles/card.css';
import '@styles/dialog.css';
import Home from './pages/Home';
import Store from './pages/Store';
import Orders from './pages/Orders';
import About from './pages/About';
import Contact from './pages/Contact';
import AccountSettings from './pages/AccountSettings';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyAccount from './pages/VerifyAccount';
import Layout from './components/layout/Layout';
import StoreItems from './components/store_items/StoreItems';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';

const App = () => {
    return (
        <div>
            <BrowserRouter>
                <Routes>
                    {/* Try putting product route OUTSIDE and ABOVE the Layout routes */}
                    <Route element={<Layout />}>
                        <Route path='/' element={<Navigate to="/home" replace />} />
                        <Route path='/home' element={<Home />} />
                        <Route path='/orders' element={<Orders />} />
                        <Route path='/about' element={<About />} />
                        <Route path='/contact' element={<Contact />} />
                        <Route path='/account-settings' element={<AccountSettings />} />
                        <Route path='/forgot-password' element={<ForgotPassword />} />
                        <Route path='/reset-password' element={<ResetPassword />} />
                        <Route path='/verify' element={<VerifyAccount />} />

                        <Route path='/store' element={<Store />}>
                            <Route index element={<Navigate to="materials" replace />} />
                            <Route path=":category" element={<StoreItems />} />
                        </Route>

                        <Route path='/product/:id' element={<ProductDetail />} />
                        <Route path='/checkout' element={<Checkout />} />

                    </Route>
                </Routes>
            </BrowserRouter>
        </div>
    )
}

export default App;

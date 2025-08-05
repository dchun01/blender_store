import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { OrdersProvider } from './context/OrdersContext';
import { ProductsProvider } from './context/ProductsContext';

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
    <AuthProvider>
        <OrdersProvider>
            <CartProvider>
                <ProductsProvider>
                    <App />
                </ProductsProvider>
            </CartProvider>
        </OrdersProvider>
    </AuthProvider>
);


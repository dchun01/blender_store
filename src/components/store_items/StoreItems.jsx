import React, { useState, useEffect } from "react";
import '@styles/store_items.css';
import StoreItem from '../store_item/StoreItem';
import { useProducts } from "../../context/ProductsContext";
import { useParams, Navigate } from "react-router-dom";
import SignIn from '../sign_in/SignIn';
import CreateAccount from '../create_account/CreateAccount';

const VALID_CATEGORIES = ["materials", "tools", "miscellaneous"];

const StoreItems = () => {
    const { category } = useParams();
    const { products, loading, error, retryFetch, hasData } = useProducts();
    const [modal, setModal] = useState(null);

    if (!VALID_CATEGORIES.includes(category)) {
        return <Navigate to="/store/materials" replace />;
    }

    if (loading) {
        return <div className="store-items-container">Loading products...</div>;
    }

    if (error && !hasData) {
        return (
            <div className="store-items-container">
                <p>Could not load products: {error.message}</p>
                <button onClick={retryFetch}>Retry</button>
            </div>
        );
    }

    const categoryItems = products.filter(item => item.category === category);

    return (
        <div className="store-items-container">
            <h2 className="category-title">
                {category.charAt(0).toUpperCase() + category.slice(1)}
            </h2>
            <div className="store-items-grid">
                {categoryItems.map(item => (
                    <StoreItem
                        key={item.item_id}
                        item_name={item.name}
                        id={item.item_id}
                        price={item.price}
                        image={item.image}
                        onSignInRequired={() => setModal('signin')}
                    />
                ))}
            </div>
            {categoryItems.length === 0 && hasData && (
                <p>No items found in this category.</p>
            )}
            
            <SignIn
                onCreateAccount={() => { setModal('signup') }}
                open={modal === 'signin'}
                onOpenChange={(open) => !open && setModal(null)}
            />
            <CreateAccount
                open={modal === 'signup'}
                onOpenChange={(open) => !open && setModal(null)}
            />
        </div>
    );
};

export default StoreItems;

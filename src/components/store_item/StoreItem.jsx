import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import '@styles/store_item.css';
import { useCart } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';

const StoreItem = ({ item_name, id, price, image, onSignInRequired }) => {
    const { addToCart, items } = useCart();
    const { session } = useContext(AuthContext);

    const isInCart = items.some(item => item.id === id);

    const handleAddToCart = async (e) => {
        e.preventDefault(); // Prevent the link navigation
        e.stopPropagation(); // Stop the event from bubbling up
        
        if (!session) {
            if (onSignInRequired) {
                onSignInRequired();
            }
            return;
        }
        
        if (isInCart) {
            return; // Don't add if already in cart
        }
        
        try {
            await addToCart({ id, name: item_name, price });
        } catch (error) {
            console.error('Failed to add item to cart:', error);
            // You could show a toast/notification here
        }
    };

    return (
        <div className="store-item-card"> {/* Remove Link wrapper from here */}
            <Link to={`/product/${id}`} className="store-item-link">
                <div className="store-item-image">
                    {image ? (
                        <img src={image} alt={item_name} className="product-image" />
                    ) : (
                        <div className="image-placeholder">📦</div>
                    )}
                </div>
                <div className="store-item-content">
                    <h3 className="store-item-name">{item_name}</h3>
                    <p className="store-item-price">${price}</p>
                </div>
            </Link>
            {/* Move button outside of Link to prevent conflicts */}
            <div className="store-item-actions">
                <button
                    className={`store-item-button ${isInCart ? 'in-cart' : ''}`}
                    onClick={handleAddToCart}
                    disabled={isInCart}
                >
                    {isInCart ? 'In Cart' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
};

export default StoreItem;

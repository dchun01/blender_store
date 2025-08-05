import React, { useState, useContext } from 'react';
import { useParams, Navigate, Link, useLocation } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import SignIn from '../components/sign_in/SignIn';
import CreateAccount from '../components/create_account/CreateAccount';
import '@styles/product_detail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const location = useLocation();
    const { products, loading, error } = useProducts();
    const { addToCart, items } = useCart();
    const { session } = useContext(AuthContext);
    const [modal, setModal] = useState(null);

    if (loading) {
        return <div className="product-detail-loading">Loading product...</div>;
    }

    if (error) {
        return (
            <div className="product-detail-error">
                <p>Error loading product: {error.message}</p>
                <Link to="/store" className="back-link">← Back to Store</Link>
            </div>
        );
    }

    // Fixed: Compare string to string instead of number to string
    const product = products.find(p => p.item_id === id);

    if (!product) {
        return <Navigate to="/store" replace />;
    }

    const isInCart = items.some(item => item.id === product.item_id);

    const handleAddToCart = async () => {
        if (!session) {
            setModal('signin');
            return;
        }
        if (isInCart) {
            return; // Don't add if already in cart
        }
        
        try {
            await addToCart({
                id: product.item_id,
                name: product.name,
                price: product.price
            });
        } catch (error) {
            console.error('Failed to add item to cart:', error);
            // You could show a toast/notification here
        }
    };

    return (
        <div className="product-detail-container">
            <div className="product-detail-breadcrumb">
                <Link to="/store" className="breadcrumb-link">Store</Link>
                <span className="breadcrumb-separator">›</span>
                <Link to={`/store/${product.category}`} className="breadcrumb-link">
                    {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                </Link>
                <span className="breadcrumb-separator">›</span>
                <span className="breadcrumb-current">{product.name}</span>
            </div>

            <div className="product-detail-content">
                <div className="product-image-section">
                    <div className="product-main-image">
                        {product.image ? (
                            <img src={product.image} alt={product.name} />
                        ) : (
                            <div className="image-placeholder-large">
                                <span>📦</span>
                                <p>No image available</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="product-info-section">
                    <h1 className="product-title">{product.name}</h1>

                    <div className="product-price">
                        <span className="price-amount">${product.price}</span>
                    </div>

                    <div className="product-category">
                        <span className="category-label">Category:</span>
                        <Link to={`/store/${product.category}`} className="category-link">
                            {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                        </Link>
                    </div>

                    <div className="product-actions">
                        <button
                            className={`add-to-cart-btn ${isInCart ? 'in-cart' : ''}`}
                            onClick={handleAddToCart}
                            disabled={isInCart}
                        >
                            {isInCart ? 'Already in Cart' : 'Add to Cart'}
                        </button>
                    </div>

                    <div className="product-description">
                        <h3>Description</h3>
                        <p>
                            {product.description ||
                                `High-quality ${product.name.toLowerCase()} perfect for your needs. This item belongs to our ${product.category} collection and offers excellent value for money.`
                            }
                        </p>
                    </div>

                    <div className="product-details">
                        <h3>Product Details</h3>
                        <ul>
                            <li><strong>Item ID:</strong> {product.item_id}</li>
                            <li><strong>Category:</strong> {product.category}</li>
                            <li><strong>Availability:</strong> In Stock</li>
                        </ul>
                    </div>
                </div>
            </div>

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

export default ProductDetail;

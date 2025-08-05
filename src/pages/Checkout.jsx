import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrdersContext';
import { useAuth } from '../context/AuthContext';
import config from '../config.json';
import '../styles/checkout.css';

const Checkout = () => {
    const { items, getTotalItems, getTotalPrice, clearCart } = useCart();
    const { addOrder } = useOrders();
    const { userId, session } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: 'John',
        lastName: 'Doe',
        email: '', // User must enter their own email
        phone: '(555) 123-4567',
        address: '123 Demo Street',
        city: 'Demo City',
        state: 'CA',
        zipCode: '90210',
        paymentMethod: 'stripe'
    });

    const [isProcessing, setIsProcessing] = useState(false);
    const [emailError, setEmailError] = useState('');

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear email error when user starts typing
        if (name === 'email' && emailError) {
            setEmailError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log('Session:', session);
        console.log('Access Token:', session ? session.getAccessToken().getJwtToken() : 'No session');
        console.log('items', items)
        if (items.length === 0) return;
        console.log('items check')

        // Check if user is authenticated - TEMPORARILY DISABLED FOR TESTING
        // if (!userId || !session) {
        //     alert('Please sign in to complete your purchase');
        //     navigate('/signin'); // Adjust path based on your signin route
        //     return;
        // }

        // Validate email
        if (!validateEmail(formData.email)) {
            console.log('invalid email')
            setEmailError('Please enter a valid email address');
            return;
        }

        console.log('before processing is set to true')
        setIsProcessing(true);
        try {
            const subtotal = getTotalPrice();
            const total = subtotal; // No tax or shipping for digital downloads

            const orderData = {
                orderId: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                userId: userId || 'test-user-123', // Cognito user ID for AWS API Gateway
                email: formData.email, // Most important field for digital delivery
                customerInfo: {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phone: formData.phone
                },
                items: items.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                total: parseFloat(total.toFixed(2)),
                itemCount: getTotalItems(),
                orderType: 'digital_download',
                orderDate: new Date().toISOString(),
                status: 'completed' // Digital orders are immediately completed
            };

            console.log("before request");

            // Call AWS API Gateway to store in DynamoDB
            // const accessToken = session.getAccessToken().getJwtToken();
            const response = await fetch(`${config.API_URL}/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                throw new Error(`Failed to process order: ${response.status}`);
            }

            const result = await response.json();
            console.log('Order stored in DynamoDB:', result);

            // Add to local orders context for UI consistency
            addOrder(orderData);
            await clearCart();

            // Show success message about email delivery
            alert(`Order confirmed! Download links will be sent to ${formData.email}`);

            // Navigate to orders page
            navigate('/orders');
        } catch (error) {
            console.error('Failed to place order:', error);
            alert('Failed to process order. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const subtotal = getTotalPrice();
    const total = subtotal; // No tax or shipping for digital downloads

    // Show sign-in message if user is not authenticated - TEMPORARILY DISABLED FOR TESTING
    // if (!userId || !session) {
    //     return (
    //         <div className="checkout-container empty-cart-container">
    //             <div className="empty-cart-message">
    //                 <h2>Please Sign In</h2>
    //                 <p>You need to be signed in to complete your purchase and receive download links.</p>
    //                 <button
    //                     className="continue-shopping-btn"
    //                     onClick={() => navigate('/signin')}
    //                 >
    //                     Sign In
    //                 </button>
    //             </div>
    //         </div>
    //     );
    // }

    if (items.length === 0) {
        return (
            <div className="checkout-container empty-cart-container">
                <div className="empty-cart-message">
                    <h2>Your cart is empty</h2>
                    <p>Add some items to your cart before checking out.</p>
                    <button
                        className="continue-shopping-btn"
                        onClick={() => navigate('/store')}
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-container">
            <div className="checkout-main">
                <h1 className="checkout-title">Checkout</h1>

                <div className="checkout-items">
                    <h3>Order Items ({getTotalItems()} items)</h3>
                    {items.map(item => (
                        <div key={item.id} className="checkout-item">
                            <div className="checkout-item-image">
                                IMG
                            </div>
                            <div className="checkout-item-details">
                                <div className="checkout-item-name">{item.name}</div>
                                <div className="checkout-item-price">${item.price.toFixed(2)}</div>
                            </div>
                            <div className="checkout-item-quantity">
                                Qty: {item.quantity}
                            </div>
                        </div>
                    ))}
                </div>

                <form className="checkout-form" onSubmit={handleSubmit}>
                    <div className="form-section">
                        <h3 className="form-section-title">Contact Information</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="firstName">First Name *</label>
                                <input
                                    type="text"
                                    id="firstName"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="lastName">Last Name *</label>
                                <input
                                    type="text"
                                    id="lastName"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email * (for download links)</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                                className={emailError ? 'error' : ''}
                                placeholder="your.email@example.com"
                            />
                            {emailError && <span className="error-message">{emailError}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="phone">Phone</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3 className="form-section-title">Shipping Address</h3>
                        <div className="form-group">
                            <label htmlFor="address">Address *</label>
                            <input
                                type="text"
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="city">City *</label>
                                <input
                                    type="text"
                                    id="city"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="state">State *</label>
                                <input
                                    type="text"
                                    id="state"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="zipCode">ZIP Code *</label>
                            <input
                                type="text"
                                id="zipCode"
                                name="zipCode"
                                value={formData.zipCode}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3 className="form-section-title">Payment Method</h3>
                        <div className="form-group">
                            <label htmlFor="paymentMethod">Payment Method</label>
                            <div className="payment-method-display">
                                <span className="stripe-badge">🔒 Digital Download - No Payment Required</span>
                                <small>Portfolio demo - Digital assets delivered via email</small>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <div className="checkout-sidebar">
                <h3 className="order-summary-title">Order Summary</h3>

                <div className="order-summary">
                    <div className="summary-row">
                        <span>Digital Items ({getTotalItems()} items)</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                        <span>Tax</span>
                        <span>N/A</span>
                    </div>
                    <div className="summary-row">
                        <span>Shipping</span>
                        <span>Digital Delivery</span>
                    </div>
                    <div className="summary-row total">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                </div>

                <button
                    type="submit"
                    className="place-order-btn"
                    onClick={handleSubmit}
                    disabled={isProcessing}
                >
                    {isProcessing ? 'Processing...' : 'Place Order'}
                </button>
            </div>
        </div>
    );
};

export default Checkout;
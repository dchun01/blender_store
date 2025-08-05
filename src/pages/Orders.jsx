import React, { useState, useEffect } from "react";
import { useAuth } from '../context/AuthContext';
import config from '../config.json';
import '@styles/orders.css';

export default function Orders() {
    const { userId, session } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch orders from API Gateway
    const fetchOrders = async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // For testing without Cognito authorizer - use query parameter
            // Later when you enable Cognito authorizer, remove the userId query param
            const response = await fetch(`${config.API_URL}/orders?userId=${userId}`, {
                method: 'GET'
                // Remove headers to avoid CORS preflight
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch orders: ${response.status}`);
            }

            const data = await response.json();
            console.log('Fetched orders:', data);

            setOrders(data.orders || []);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch orders when component mounts or userId changes
    useEffect(() => {
        fetchOrders();
    }, [userId]);

    // Handle download functionality
    const handleDownload = async (orderId, items) => {
        try {
            console.log(`Downloading assets for order ${orderId}`);
            console.log(`API URL: ${config.API_URL}/download`);
            console.log(`Full URL: ${config.API_URL}/download?orderId=${orderId}&userId=${userId}`);
            
            // Call your download API endpoint - no headers to avoid CORS preflight
            const response = await fetch(`${config.API_URL}/download?orderId=${orderId}&userId=${userId}`, {
                method: 'GET'
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);

            if (!response.ok) {
                const errorText = await response.text();
                console.log('Error response:', errorText);
                throw new Error(`Failed to get download link: ${response.status} - ${errorText}`);
            }

            // Check if response is a zip file (binary) or JSON (error/info)
            const contentType = response.headers.get('content-type');
            
            if (contentType && contentType.includes('application/zip')) {
                // Handle zip file download
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                
                // Create temporary download link
                const a = document.createElement('a');
                a.href = url;
                a.download = `order_${orderId}_assets.zip`;
                document.body.appendChild(a);
                a.click();
                
                // Cleanup
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                console.log('Zip file downloaded successfully');
            } else {
                // Handle JSON response (might contain downloadUrl or error)
                const data = await response.json();
                console.log('Download response:', data);

                if (data.downloadUrl) {
                    window.open(data.downloadUrl, '_blank');
                } else if (data.error) {
                    throw new Error(data.message || 'Download failed');
                } else {
                    alert('Download link not available. Please try again.');
                }
            }

        } catch (err) {
            console.error('Error downloading assets:', err);
            alert(`Failed to download assets: ${err.message}`);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatOrderId = (orderId) => {
        if (!orderId) return 'Unknown Order';
        
        // Extract timestamp from order ID (format: order_timestamp_randomstring)
        const parts = orderId.split('_');
        if (parts.length >= 2 && parts[0] === 'order') {
            const timestamp = parseInt(parts[1]);
            if (!isNaN(timestamp)) {
                const date = new Date(timestamp);
                const orderNumber = `#${timestamp.toString().slice(-6)}`; // Last 6 digits as order number
                return `Order ${orderNumber}`;
            }
        }
        
        // Fallback: show last 8 characters of orderId
        return `Order #${orderId.slice(-8).toUpperCase()}`;
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'pending': return 'status-pending';
            case 'processing': return 'status-processing';
            case 'shipped': return 'status-shipped';
            case 'delivered': return 'status-delivered';
            case 'cancelled': return 'status-cancelled';
            default: return 'status-pending';
        }
    };

    // Show sign-in message if user is not authenticated
    if (!userId) {
        return (
            <section className="orders-page">
                <div className="orders-header">
                    <h1>Your Orders</h1>
                    <p>Please sign in to view your orders</p>
                </div>
                <div className="empty-orders">
                    <div className="empty-orders-content">
                        <h2>Sign In Required</h2>
                        <p>You need to be signed in to view your order history.</p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="orders-page">
            <div className="orders-header">
                <h1>Your Orders</h1>
                <p>Track and manage your orders</p>
            </div>

            {loading ? (
                <div className="empty-orders">
                    <div className="empty-orders-content">
                        <h2>Loading your orders...</h2>
                        <p>Please wait while we fetch your order history.</p>
                    </div>
                </div>
            ) : error ? (
                <div className="empty-orders">
                    <div className="empty-orders-content">
                        <h2>Error loading orders</h2>
                        <p>{error}</p>
                        <button onClick={fetchOrders} style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>
                            Try Again
                        </button>
                    </div>
                </div>
            ) : orders.length === 0 ? (
                <div className="empty-orders">
                    <div className="empty-orders-content">
                        <h2>No orders yet</h2>
                        <p>When you place orders, they'll appear here.</p>
                    </div>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map(order => (
                        <div key={order.orderId || order.id} className="order-card">
                            <div className="order-header">
                                <div className="order-info">
                                    <h3>{formatOrderId(order.orderId || order.id)}</h3>
                                    <p className="order-date">
                                        Placed on {formatDate(order.orderDate)}
                                    </p>
                                </div>
                                <div className="order-status">
                                    <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                    </span>
                                </div>
                            </div>

                            <div className="order-items">
                                {order.items.map(item => (
                                    <div key={item.id} className="order-item">
                                        <div className="item-info">
                                            <span className="item-name">{item.name}</span>
                                            <span className="item-quantity">Qty: {item.quantity}</span>
                                        </div>
                                        <div className="item-price">
                                            ${item.price.toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="order-footer">
                                <div className="order-summary">
                                    <span className="item-count">
                                        {order.itemCount} item{order.itemCount !== 1 ? 's' : ''}
                                    </span>
                                    <span className="total-amount">
                                        Total: ${(order.total || order.totalAmount || 0).toFixed(2)}
                                    </span>
                                </div>
                                <div className="order-actions">
                                    <button 
                                        className="download-btn"
                                        onClick={() => handleDownload(order.orderId || order.id, order.items)}
                                        title="Download your digital assets"
                                    >
                                        📥 Download Assets
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

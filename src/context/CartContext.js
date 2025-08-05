import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import CartServiceFactory from '../services/CartServiceFactory';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cartService, setCartService] = useState(null);
    
    // Get auth context to handle user changes
    const authContext = useContext(AuthContext);
    const session = authContext?.session;
    const userId = session?.getIdToken?.()?.payload?.['cognito:username'] || 
                   session?.idToken?.payload?.username || 
                   null;

    // Initialize cart service
    useEffect(() => {
        const initializeCartService = async () => {
            // Create service using factory - easy to switch to cloud later
            const serviceType = CartServiceFactory.getRecommendedType(
                { userId }, 
                { /* Add config options here when needed */ }
            );
            const service = CartServiceFactory.create(serviceType, userId);
            setCartService(service);
            
            try {
                const initialItems = await service.getItems();
                setItems(initialItems);
            } catch (error) {
                console.error('Failed to initialize cart:', error);
                setItems([]);
            } finally {
                setLoading(false);
            }
        };

        initializeCartService();
    }, [userId]);

    // Handle user authentication changes
    useEffect(() => {
        if (!cartService) return;

        const handleUserChange = async () => {
            if (userId) {
                // User signed in - migrate guest cart if needed
                if (cartService.userId === 'guest') {
                    try {
                        const mergedItems = await cartService.migrateGuestCart(userId);
                        setItems(mergedItems);
                    } catch (error) {
                        console.error('Failed to migrate guest cart:', error);
                    }
                } else {
                    // User switched - update service and reload items
                    cartService.setUserId(userId);
                    try {
                        const userItems = await cartService.getItems();
                        setItems(userItems);
                    } catch (error) {
                        console.error('Failed to load user cart:', error);
                    }
                }
            } else {
                // User signed out - clear user cart and switch to guest
                if (cartService.userId !== 'guest') {
                    try {
                        await cartService.clearUserCart();
                        const guestItems = await cartService.getItems();
                        setItems(guestItems);
                    } catch (error) {
                        console.error('Failed to clear user cart:', error);
                    }
                }
            }
        };

        handleUserChange();
    }, [userId, cartService]);

    // Cart operations
    const addItem = async (item) => {
        if (!cartService) return;
        
        try {
            const updatedItems = await cartService.addItem(item);
            setItems(updatedItems);
            return updatedItems;
        } catch (error) {
            console.error('Failed to add item to cart:', error);
            throw error;
        }
    };

    const removeItem = async (id) => {
        if (!cartService) return;
        
        try {
            const updatedItems = await cartService.removeItem(id);
            setItems(updatedItems);
            return updatedItems;
        } catch (error) {
            console.error('Failed to remove item from cart:', error);
            throw error;
        }
    };

    const updateQuantity = async (id, quantity) => {
        if (!cartService) return;
        
        try {
            const updatedItems = await cartService.updateQuantity(id, quantity);
            setItems(updatedItems);
            return updatedItems;
        } catch (error) {
            console.error('Failed to update item quantity:', error);
            throw error;
        }
    };

    const clearCart = async () => {
        if (!cartService) return;
        
        try {
            const updatedItems = await cartService.clearCart();
            setItems(updatedItems);
            return updatedItems;
        } catch (error) {
            console.error('Failed to clear cart:', error);
            throw error;
        }
    };

    // Helper functions
    const getTotalItems = () => items.reduce((total, item) => total + item.quantity, 0);
    const getTotalPrice = () => items.reduce((total, item) => total + (item.price * item.quantity), 0);
    const hasItem = (itemId) => items.some(item => item.id === itemId);

    return (
        <CartContext.Provider value={{
            items,
            loading,
            addItem,
            addToCart: addItem, // Alias for convenience
            removeItem,
            updateQuantity,
            clearCart,
            getTotalItems,
            getTotalPrice,
            hasItem,
            // Expose service for advanced operations if needed
            cartService
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

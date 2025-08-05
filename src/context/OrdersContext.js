// src/context/OrdersContext.js
import React, { createContext, useContext, useReducer } from 'react';

const OrdersContext = createContext();

const ordersReducer = (state, action) => {
    switch (action.type) {
        case 'ADD_ORDER':
            return {
                ...state,
                orders: [action.payload, ...state.orders] // Add new order at the beginning
            };

        case 'UPDATE_ORDER_STATUS':
            return {
                ...state,
                orders: state.orders.map(order =>
                    order.id === action.payload.orderId
                        ? { ...order, status: action.payload.status }
                        : order
                )
            };

        default:
            return state;
    }
};

export const OrdersProvider = ({ children }) => {
    const [state, dispatch] = useReducer(ordersReducer, { orders: [] });

    const addOrder = (orderData) => {
        const order = {
            id: `order-${Date.now()}`,
            ...orderData,
            orderDate: new Date().toISOString(),
            status: 'pending'
        };
        dispatch({ type: 'ADD_ORDER', payload: order });
        return order.id;
    };

    const updateOrderStatus = (orderId, status) => {
        dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId, status } });
    };

    return (
        <OrdersContext.Provider value={{
            orders: state.orders,
            addOrder,
            updateOrderStatus
        }}>
            {children}
        </OrdersContext.Provider>
    );
};

export const useOrders = () => {
    const context = useContext(OrdersContext);
    if (!context) {
        throw new Error('useOrders must be used within an OrdersProvider');
    }
    return context;
};

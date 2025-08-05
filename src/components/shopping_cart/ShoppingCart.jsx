import * as React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Avatar from "@radix-ui/react-avatar";
import { FaShoppingCart, FaTrash, FaMinus, FaPlus } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import '@styles/shopping_cart.css'


const ShoppingCart = () => {
    const { items, removeItem, clearCart, getTotalItems, getTotalPrice } = useCart();
    const navigate = useNavigate();
    const totalItems = getTotalItems();

    const handleCheckout = () => {
        if (items.length === 0) return;
        navigate('/checkout');
    };

    return (
        <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger asChild>
                <button className="cart-button" aria-label="Shopping cart">
                    <FaShoppingCart />
                    {totalItems > 0 && (
                        <span className="cart-badge">{totalItems}</span>
                    )}
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content className="cart-dropdown" sideOffset={5}>
                    <div className="cart-header">
                        <h3>Shopping Cart</h3>
                        {items.length > 0 && (
                            <button
                                className="clear-cart-btn"
                                onClick={async () => {
                                    try {
                                        await clearCart();
                                    } catch (error) {
                                        console.error('Failed to clear cart:', error);
                                    }
                                }}
                                title="Clear cart"
                            >
                                <FaTrash size={12} />
                            </button>
                        )}
                    </div>

                    <div className="cart-items">
                        {items.length === 0 ? (
                            <div className="empty-cart">Your cart is empty</div>
                        ) : (
                            items.map(item => (
                                <div key={item.id} className="cart-item">
                                    <div className="cart-item-info">
                                        <span className="cart-item-name">{item.name}</span>
                                        <span className="cart-item-price">${item.price.toFixed(2)}</span>
                                    </div>
                                    <div className="cart-item-controls">
                                        <span className="quantity">Qty: {item.quantity}</span>
                                        <button
                                            className="remove-btn"
                                            onClick={async () => {
                                                try {
                                                    await removeItem(item.id);
                                                } catch (error) {
                                                    console.error('Failed to remove item:', error);
                                                }
                                            }}
                                        >
                                            <FaTrash size={10} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {items.length > 0 && (
                        <>
                            <div className="cart-total">
                                <strong>Total: ${getTotalPrice().toFixed(2)}</strong>
                            </div>
                            <div className="cart-actions">
                                <button
                                    className="checkout-btn"
                                    onClick={handleCheckout}
                                >
                                    Checkout
                                </button>
                            </div>
                        </>
                    )}

                    <DropdownMenu.Arrow className="cart-arrow" />
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
};

export default ShoppingCart;
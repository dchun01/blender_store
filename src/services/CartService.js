/**
 * Abstract CartService interface
 * This allows switching between local storage and cloud API implementations
 */
class CartService {
    /**
     * Get all cart items for the current user
     * @returns {Promise<Array>} Array of cart items
     */
    async getItems() {
        throw new Error('getItems method must be implemented');
    }

    /**
     * Add an item to the cart
     * @param {Object} item - Item to add {id, name, price, quantity}
     * @returns {Promise<Array>} Updated cart items
     */
    async addItem(item) {
        throw new Error('addItem method must be implemented');
    }

    /**
     * Remove an item from the cart
     * @param {string} itemId - ID of item to remove
     * @returns {Promise<Array>} Updated cart items
     */
    async removeItem(itemId) {
        throw new Error('removeItem method must be implemented');
    }

    /**
     * Update item quantity
     * @param {string} itemId - ID of item to update
     * @param {number} quantity - New quantity
     * @returns {Promise<Array>} Updated cart items
     */
    async updateQuantity(itemId, quantity) {
        throw new Error('updateQuantity method must be implemented');
    }

    /**
     * Clear all items from cart
     * @returns {Promise<Array>} Empty cart array
     */
    async clearCart() {
        throw new Error('clearCart method must be implemented');
    }

    /**
     * Check if an item exists in the cart
     * @param {string} itemId - ID of item to check
     * @returns {Promise<boolean>} True if item exists
     */
    async hasItem(itemId) {
        const items = await this.getItems();
        return items.some(item => item.id === itemId);
    }
}

export default CartService;
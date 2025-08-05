import CartService from './CartService.js';

/**
 * Local Storage implementation of CartService
 * Stores cart data in browser's localStorage with user-specific keys
 */
class LocalStorageCartService extends CartService {
    constructor(userId = 'guest') {
        super();
        this.userId = userId;
        this.storageKey = `cart_${userId}`;
    }

    /**
     * Update the user ID (useful when user signs in/out)
     * @param {string} userId - New user ID
     */
    setUserId(userId) {
        this.userId = userId || 'guest';
        this.storageKey = `cart_${this.userId}`;
    }

    /**
     * Get cart items from localStorage
     * @returns {Promise<Array>} Array of cart items
     */
    async getItems() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error reading cart from localStorage:', error);
            return [];
        }
    }

    /**
     * Save cart items to localStorage
     * @private
     * @param {Array} items - Cart items to save
     */
    async _saveItems(items) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(items));
        } catch (error) {
            console.error('Error saving cart to localStorage:', error);
            throw new Error('Failed to save cart');
        }
    }

    /**
     * Add an item to the cart
     * @param {Object} item - Item to add {id, name, price}
     * @returns {Promise<Array>} Updated cart items
     */
    async addItem(item) {
        const items = await this.getItems();
        
        // Check if item already exists (strict 1 limit)
        const existingItem = items.find(cartItem => cartItem.id === item.id);
        if (existingItem) {
            // Item already exists, don't add again
            return items;
        }

        // Add new item with quantity 1
        const newItem = { ...item, quantity: 1, addedAt: new Date().toISOString() };
        const updatedItems = [...items, newItem];
        
        await this._saveItems(updatedItems);
        return updatedItems;
    }

    /**
     * Remove an item from the cart
     * @param {string} itemId - ID of item to remove
     * @returns {Promise<Array>} Updated cart items
     */
    async removeItem(itemId) {
        const items = await this.getItems();
        const updatedItems = items.filter(item => item.id !== itemId);
        
        await this._saveItems(updatedItems);
        return updatedItems;
    }

    /**
     * Update item quantity (enforces limit of 1)
     * @param {string} itemId - ID of item to update
     * @param {number} quantity - New quantity
     * @returns {Promise<Array>} Updated cart items
     */
    async updateQuantity(itemId, quantity) {
        const items = await this.getItems();
        
        if (quantity <= 0) {
            // Remove item if quantity is 0 or less
            return this.removeItem(itemId);
        } else if (quantity === 1) {
            // Allow quantity of 1
            const updatedItems = items.map(item =>
                item.id === itemId
                    ? { ...item, quantity: 1 }
                    : item
            );
            await this._saveItems(updatedItems);
            return updatedItems;
        } else {
            // Don't allow quantities > 1
            return items;
        }
    }

    /**
     * Clear all items from cart
     * @returns {Promise<Array>} Empty cart array
     */
    async clearCart() {
        await this._saveItems([]);
        return [];
    }

    /**
     * Clear cart when user signs out (move to guest cart)
     */
    async clearUserCart() {
        if (this.userId !== 'guest') {
            localStorage.removeItem(this.storageKey);
            this.setUserId('guest');
        }
    }

    /**
     * Migrate guest cart to user cart when user signs in
     * @param {string} newUserId - User ID after sign in
     */
    async migrateGuestCart(newUserId) {
        if (this.userId === 'guest' && newUserId) {
            const guestItems = await this.getItems();
            this.setUserId(newUserId);
            
            // Get existing user cart and merge (avoiding duplicates)
            const userItems = await this.getItems();
            const mergedItems = [...userItems];
            
            guestItems.forEach(guestItem => {
                if (!mergedItems.some(userItem => userItem.id === guestItem.id)) {
                    mergedItems.push(guestItem);
                }
            });
            
            await this._saveItems(mergedItems);
            
            // Clear guest cart
            localStorage.removeItem('cart_guest');
            
            return mergedItems;
        }
        return this.getItems();
    }
}

export default LocalStorageCartService;
import LocalStorageCartService from './LocalStorageCartService';
import CloudCartService from './CloudCartService';

/**
 * Factory for creating cart service instances
 * Makes it easy to switch between local storage and cloud implementations
 */
class CartServiceFactory {
    /**
     * Create a cart service instance
     * @param {string} type - 'local' or 'cloud'
     * @param {string} userId - User ID
     * @param {Object} options - Additional options (e.g., apiClient for cloud service)
     * @returns {CartService} Cart service instance
     */
    static create(type = 'local', userId = null, options = {}) {
        switch (type.toLowerCase()) {
            case 'local':
                return new LocalStorageCartService(userId);
            
            case 'cloud':
                if (!options.apiClient) {
                    throw new Error('apiClient is required for CloudCartService');
                }
                return new CloudCartService(options.apiClient, userId);
            
            default:
                throw new Error(`Unknown cart service type: ${type}`);
        }
    }

    /**
     * Get the recommended service type based on environment/user preferences
     * This can be expanded to include feature flags, user preferences, etc.
     * @param {Object} user - User object
     * @param {Object} config - App configuration
     * @returns {string} Recommended service type
     */
    static getRecommendedType(user = null, config = {}) {
        // For now, always recommend local storage
        // In the future, you could add logic like:
        // - If user is premium, use cloud
        // - If cloud API is unavailable, fallback to local
        // - If user has feature flag enabled, use cloud
        
        if (config.forceCloudService && config.apiClient) {
            return 'cloud';
        }
        
        return 'local';
    }
}

export default CartServiceFactory;
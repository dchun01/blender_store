import React, { createContext, useContext, useState, useEffect } from 'react';
import config from '../config.json'
const ProductsContext = createContext();

export const useProducts = () => {
    const context = useContext(ProductsContext);
    if (!context) {
        throw new Error('useProducts must be used within a ProductsProvider');
    }
    return context;
};

export const ProductsProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(config.API_URL + "/products");

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const rawText = await response.text();

            const data = JSON.parse(rawText);

            // Handle different response formats
            let productsArray;
            if (data.body && typeof data.body === 'string') {
                // If body is a JSON string, parse it
                productsArray = JSON.parse(data.body);
            } else if (Array.isArray(data)) {
                // If data is already an array
                productsArray = data;
            } else if (data.body && Array.isArray(data.body)) {
                // If body is already an array
                productsArray = data.body;
            } else {
                throw new Error('Unexpected API response format');
            }

            if (!Array.isArray(productsArray)) {
                throw new Error('Products data is not an array');
            }

            setProducts(productsArray);
            setHasAttemptedFetch(true);

        } catch (err) {
            setError(err);
            setProducts([]); // Explicitly set to empty array on error
            setHasAttemptedFetch(true);
        } finally {
            setLoading(false);
        }
    };

    // Retry function to manually refetch if needed
    const retryFetch = () => {
        setHasAttemptedFetch(false);
        fetchProducts();
    };

    useEffect(() => {
        // Only fetch if we haven't attempted yet or if we have no products and no error
        if (!hasAttemptedFetch || (products.length === 0 && !error)) {
            fetchProducts();
        }
    }, [hasAttemptedFetch, products.length, error]);

    return (
        <ProductsContext.Provider value={{
            products,
            loading,
            error,
            retryFetch,
            hasData: products.length > 0
        }}>
            {children}
        </ProductsContext.Provider>
    );
};

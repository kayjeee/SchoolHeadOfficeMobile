// src/apollo/client.js
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { nasaLog } from '../auth/nasaLogger';

/**
 * @module apollo/client
 * @description Apollo Client configuration with NASA-style logging and dynamic token management
 * @author Kagiso
 * @version 3.1.0
 * @created 2025-06-21
 * 
 * Features:
 * - Dynamic token management for JWT authentication
 * - Comprehensive error handling with NASA logging standards
 * - Network error detection and recovery
 * - Health check mechanism
 * - Secure token storage in memory
 */

// ==================================================================================
// CONSTANTS AND CONFIGURATION
// ==================================================================================
const GRAPHQL_ENDPOINT = 'http://10.0.2.2:4000/graphql';
const MODULE_TAG = 'APOLLO_CLIENT';
let authToken = null;

nasaLog('INFO', MODULE_TAG, 'Initializing Apollo Client configuration', {
    endpoint: GRAPHQL_ENDPOINT,
    environment: process.env.NODE_ENV || 'development'
});

// ==================================================================================
// HTTP LINK CONFIGURATION
// ==================================================================================
const httpLink = createHttpLink({
    uri: GRAPHQL_ENDPOINT,
    credentials: 'same-origin',
});

nasaLog('DEBUG', MODULE_TAG, 'HTTP link configured', {
    uri: GRAPHQL_ENDPOINT
});

// ==================================================================================
// ERROR HANDLING LINK
// ==================================================================================
const errorLink = onError(({ graphQLErrors, networkError, operation }) => {
    const operationContext = {
        operationName: operation.operationName,
        variables: JSON.stringify(operation.variables)
    };

    if (graphQLErrors) {
        nasaLog('ERROR', MODULE_TAG, 'GraphQL execution errors', {
            errors: graphQLErrors.map(err => ({
                message: err.message,
                path: err.path,
                extensions: err.extensions
            })),
            ...operationContext
        });
    }

    if (networkError) {
        nasaLog('CRIT', MODULE_TAG, 'Network operation failure', {
            errorMessage: networkError.message,
            name: networkError.name,
            ...operationContext,
            action: 'Check network connection or server status'
        });
    }
});

nasaLog('DEBUG', MODULE_TAG, 'Error handling link configured');

// ==================================================================================
// AUTHENTICATION LINK
// ==================================================================================
const authLink = setContext((_, { headers }) => {
    return {
        headers: {
            ...headers,
            Authorization: authToken ? `Bearer ${authToken}` : ''
        }
    };
});

nasaLog('DEBUG', MODULE_TAG, 'Authentication link configured');

// ==================================================================================
// CLIENT INITIALIZATION
// ==================================================================================
const client = new ApolloClient({
    link: errorLink.concat(authLink).concat(httpLink),
    cache: new InMemoryCache({
        typePolicies: {
            Query: {
                fields: {
                    // Add custom cache policies here
                }
            }
        }
    }),
    defaultOptions: {
        watchQuery: {
            fetchPolicy: 'cache-and-network',
            errorPolicy: 'all',
        },
        query: {
            fetchPolicy: 'network-first',
            errorPolicy: 'all',
        },
        mutate: {
            errorPolicy: 'all',
        }
    }
});

nasaLog('NOTICE', MODULE_TAG, 'Apollo Client instance created', {
    cacheConfig: 'InMemoryCache',
    defaultPolicies: client.defaultOptions
});

// ==================================================================================
// TOKEN MANAGEMENT API
// ==================================================================================
export const updateApolloClientToken = (token) => {
    const previousToken = authToken ? '***REDACTED***' : null;
    authToken = token;

    nasaLog('INFO', MODULE_TAG, 'Authentication token updated', {
        tokenPresent: !!token,
        tokenLength: token?.length || 0,
        previousTokenPresent: !!previousToken,
        action: token ? 'Authorization header set' : 'Authorization cleared'
    });
};

export const getCurrentTokenState = () => ({
    isAuthenticated: !!authToken,
    tokenLength: authToken?.length || 0,
    lastUpdated: new Date().toISOString()
});

// ==================================================================================
// HEALTH CHECK API
// ==================================================================================
export const checkApolloClientHealth = () => {
    try {
        if (!client) throw new Error('Client instance is undefined');
        if (typeof client.query !== 'function') throw new Error('Client missing query method');
        if (typeof client.mutate !== 'function') throw new Error('Client missing mutate method');

        nasaLog('DEBUG', MODULE_TAG, 'Health check passed');
        return true;
    } catch (error) {
        nasaLog('CRIT', MODULE_TAG, 'Health check failed', {
            errorMessage: error.message,
            stack: error.stack,
            action: 'Verify Apollo Client initialization'
        });
        throw error;
    }
};

// ==================================================================================
// NETWORK STATUS API
// ==================================================================================
export const getNetworkStatus = () => ({
    lastFetch: new Date().toISOString(),
    activeQueries: client.getObservableQueries().size,
    cacheSize: Object.keys(client.cache.extract()).length
});

// ==================================================================================
// INITIAL HEALTH CHECK
// ==================================================================================
try {
    checkApolloClientHealth();
    nasaLog('NOTICE', MODULE_TAG, 'Apollo Client is healthy and ready for operations');
} catch (error) {
    nasaLog('ALERT', MODULE_TAG, 'Apollo Client failed initial health check', {
        errorMessage: error.message,
        stack: error.stack,
        action: 'Critical error - application may not function properly'
    });
}

export default client;

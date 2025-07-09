// src/apollo/client.js
import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { nasaLog } from '../auth/nasaLogger';

/**
 * @module apollo/client
 * @description Apollo Client configuration with NASA-style logging and dynamic token management.
 * File uploads will now be handled manually via fetch, outside of the Apollo Link chain.
 * @author Kagiso
 * @version 3.3.0
 * @created 2025-06-21
 *
 * Features:
 * - Dynamic token management for JWT authentication
 * - Comprehensive error handling with NASA logging standards
 * - Network error detection and recovery
 * - Health check mechanism
 * - Secure token storage in memory
 * - File Uploads: Now handled manually using FormData and native fetch API,
 * separate from the Apollo Link for better React Native compatibility.
 */

// ==================================================================================
// CONSTANTS AND CONFIGURATION
// ==================================================================================
const GRAPHQL_ENDPOINT = 'http://10.0.2.2:4000/graphql';
const MODULE_TAG = 'APOLLO_CLIENT';
let authToken = null; // This variable will store the JWT token

nasaLog('INFO', MODULE_TAG, 'Initializing Apollo Client configuration', {
  endpoint: GRAPHQL_ENDPOINT,
  environment: process.env.NODE_ENV || 'development'
});

// ==================================================================================
// HTTP LINK CONFIGURATION (Standard HttpLink)
// ==================================================================================
// Using HttpLink for standard GraphQL operations. File uploads will bypass this link.
const httpLink = new HttpLink({
  uri: GRAPHQL_ENDPOINT,
  credentials: 'same-origin', // Adjust credentials as per your backend CORS policy
});

nasaLog('DEBUG', MODULE_TAG, 'Standard HTTP link configured', {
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
  // Chain the links: errorLink -> authLink -> httpLink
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
/**
 * Updates the authentication token used by the Apollo Client.
 * @param {string | null} token The JWT token to set, or null to clear.
 */
export const updateApolloClientToken = (token) => {
  const previousToken = authToken ? '***REDACTED***' : null;
  authToken = token; // Update the module-level variable

  nasaLog('INFO', MODULE_TAG, 'Authentication token updated', {
    tokenPresent: !!token,
    tokenLength: token?.length || 0,
    previousTokenPresent: !!previousToken,
    action: token ? 'Authorization header set' : 'Authorization cleared'
  });
};

/**
 * Returns the current state of the authentication token.
 * @returns {{isAuthenticated: boolean, tokenLength: number, lastUpdated: string, token?: string}}
 * isAuthenticated: true if a token is present, false otherwise.
 * tokenLength: Length of the token string, 0 if no token.
 * lastUpdated: ISO string of when the token was last updated.
 * token: The actual token string (use with caution, for direct fetch only).
 */
export const getCurrentTokenState = () => ({
  isAuthenticated: !!authToken,
  tokenLength: authToken?.length || 0,
  lastUpdated: new Date().toISOString(),
  token: authToken, // Expose the token for manual fetch operations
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

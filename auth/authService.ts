/**
 * ==================================================================================
 * AUTHENTICATION MODULE - CORE SERVICE LAYER
 * ==================================================================================
 *
 * This service layer encapsulates all complex business logic and API interactions
 * related to authentication and user management. It separates concerns, making the
 * AuthProvider lean and focused on state management, while this service handles
 * fetching data, performing mutations, and determining application-level roles.
 *
 * @author Kagiso
 * @version 1.0.0 // Extracted and refactored from AuthContext.tsx
 * @created 2025-06-21
 */

import { ApolloClient } from '@apollo/client';
import Auth0, { Auth0 as Auth0Instance, User as Auth0User } from 'react-native-auth0'; // Ensure correct Auth0 import
import { UserProfile, UserRole, School } from '../src/types/User'; // Assuming UserProfile, UserRole, School types
import { nasaLog } from './nasaLogger';
import { auth0Config } from './auth0Config';
import { GET_USER_BY_AUTH0_ID, CREATE_USER, UPDATE_USER_ROLES, GET_USER_SCHOOLS } from './authGraphQL';

/**
 * Interface for the parameters required by the authentication service functions.
 * This allows for dependency injection of Apollo Client and Auth0 instances.
 */
interface AuthServiceParams {
  apolloClient: ApolloClient<any>;
  auth0: Auth0Instance; // Explicitly use Auth0Instance from 'react-native-auth0'
}

/**
 * Represents a simplified school object returned by GraphQL.
 * @typedef {Object} SimplifiedSchool
 * @property {string} _id
 * @property {string} name
 */
type SimplifiedSchool = Pick<School, '_id' | 'name'>;


// ================================================================================
// AUTH0 MANAGEMENT API INTERACTION FUNCTIONS
// ================================================================================

/**
 * Fetches an Auth0 Management API token using client credentials.
 * This token is required to query Auth0's management API for user roles.
 * @returns {Promise<string>} The management API access token.
 * @throws {Error} If token fetch fails.
 */
export const fetchManagementToken = async (): Promise<string> => {
  nasaLog('DEBUG', 'AUTH_SERVICE_API', 'Requesting Auth0 Management API token');

  try {
    // IMPORTANT: These client_id and client_secret are for Auth0 Management API,
    // and should be securely managed (e.g., environment variables, secrets manager)
    // and never exposed directly in client-side production code.
    const res = await fetch(`https://${auth0Config.domain}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: 'ozF8U3tIG612iT12nUxZL8bon05ra1NJ', // Replace with your Management API Client ID
        client_secret: 'TNvfeW3TpYlH-mn71oGQPiL9BvQ7T2B4LjuYND0aENvGiMj40pgsPV4H10rPetwx', // Replace with your Management API Client Secret
        audience: `https://${auth0Config.domain}/api/v2/`,
        grant_type: 'client_credentials',
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      nasaLog('ERROR', 'AUTH_SERVICE_API', 'Management token fetch failed', {
        status: res.status,
        statusText: res.statusText,
        errorResponse: errorBody,
        operation: 'fetchManagementToken'
      });
      throw new Error(`Auth0 Management API token fetch failed: HTTP ${res.status} - ${errorBody}`);
    }

    const data = await res.json();
    nasaLog('INFO', 'AUTH_SERVICE_API', 'Management token received successfully', {
      tokenLength: data.access_token?.length || 0,
      expiresIn: data.expires_in,
      tokenType: data.token_type
    });
    return data.access_token;
  } catch (error: any) {
    nasaLog('CRIT', 'AUTH_SERVICE_API', 'Critical failure during Auth0 Management API token fetch', {
      errorMessage: error.message,
      errorName: error.name,
      stackTrace: error.stack,
      action: 'Impacts Auth0 role synchronization'
    });
    throw error;
  }
};

/**
 * Fetches user roles directly from Auth0's Management API.
 * These are roles assigned within Auth0's RBAC system.
 * @param {string} token - Auth0 Management API access token.
 * @param {string} userId - The Auth0 user ID (e.g., 'auth0|abcdef123').
 * @returns {Promise<string[]>} An array of role names from Auth0.
 */
export const fetchUserRoles = async (token: string, userId: string): Promise<string[]> => {
  nasaLog('DEBUG', 'AUTH_SERVICE_API', 'Fetching Auth0 RBAC roles for user', { userId });

  try {
    const res = await fetch(`https://${auth0Config.domain}/api/v2/users/${userId}/roles`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      const errorBody = await res.text();
      nasaLog('ERROR', 'AUTH_SERVICE_API', 'Auth0 role fetch failed', {
        status: res.status,
        statusText: res.statusText,
        userId,
        errorResponse: errorBody,
        operation: 'fetchUserRoles'
      });
      throw new Error(`Auth0 role fetch failed: HTTP ${res.status} - ${errorBody}`);
    }

    const roles = await res.json();
    const roleNames = roles.map((role: any) => role.name); // Auth0 roles come as {id, name} objects
    nasaLog('INFO', 'AUTH_SERVICE_API', 'Auth0 RBAC roles retrieved successfully', {
      userId,
      roles: roleNames,
      count: roleNames.length
    });
    return roleNames;
  } catch (error: any) {
    nasaLog('ERROR', 'AUTH_SERVICE_API', 'Failed to fetch Auth0 roles', {
      userId,
      errorMessage: error.message,
      errorName: error.name,
      stackTrace: error.stack,
      action: 'Proceeding without Auth0 RBAC roles'
    });
    return []; // Return empty array on failure, allowing the authentication flow to continue
  }
};

// ================================================================================
// APPLICATION-LEVEL ROLE DETERMINATION (ASYNCHRONOUS, PER USER REQUEST)
// ================================================================================

/**
 * Determines application-level roles for a user by fetching their associated schools
 * from the backend GraphQL API. This function makes an explicit asynchronous call
 * to the GraphQL server.
 *
 * Business Logic: If a user has any schools associated, they are considered 'admin'.
 * Otherwise, they are 'guest'.
 *
 * NOTE ON REDUNDANCY: This function performs its own GraphQL call to fetch user schools.
 * The `getUserFromDB` function also fetches user schools. In a performance-optimized
 * scenario, `determineAppRoles` could be synchronous and directly use the `schools`
 * data already available in the `UserProfile` object passed to it, avoiding a redundant
 * network request. This implementation is as per your specific request for this function.
 *
 * @param {UserProfile | null} profile - The user's profile object (from backend or Auth0), must contain `auth0_id`.
 * @returns {Promise<UserRole[]>} A promise that resolves to an array of assigned roles.
 */
export const determineAppRoles = async (profile: UserProfile | null): Promise<UserRole[]> => {
  const GRAPHQL_ENDPOINT = 'http://localhost:4000/graphql'; // Your GraphQL endpoint

  if (!profile || !profile.auth0_id) {
    nasaLog('INFO', 'AUTH_SERVICE_APP_ROLES', 'Assigning guest role due to missing or incomplete user profile', {
      reason: profile ? 'User profile missing auth0_id' : 'User profile not found (new user)'
    });
    return ['guest'];
  }

  nasaLog('INFO', 'AUTH_SERVICE_APP_ROLES', `Fetching schools for user ${profile.auth0_id} via GraphQL to determine roles.`, {
    auth0_id: profile.auth0_id,
    operation: 'determineAppRoles_graphql_fetch'
  });

  try {
    const graphqlQuery = {
      query: GET_USER_SCHOOLS.loc?.source.body, // Access the query string from gql object
      variables: {
        auth0Id: profile.auth0_id,
      },
    };

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': `Bearer ${yourAuthToken}` // IMPORTANT: Add token if backend requires it
      },
      body: JSON.stringify(graphqlQuery),
    });

    if (!response.ok) {
      const errorText = await response.text();
      nasaLog('ERROR', 'AUTH_SERVICE_APP_ROLES', 'GraphQL fetch failed with HTTP error', {
        auth0_id: profile.auth0_id,
        status: response.status,
        statusText: response.statusText,
        responseText: errorText.substring(0, 500)
      });
      return ['guest'];
    }

    const result = await response.json();

    if (result.errors) {
      nasaLog('ERROR', 'AUTH_SERVICE_APP_ROLES', 'GraphQL response contained errors', {
        auth0_id: profile.auth0_id,
        graphqlErrors: result.errors.map((err: any) => ({
          message: err.message,
          code: err.extensions?.code,
          path: err.path
        })),
      });

      const isUserNotFound = result.errors.some(
        (err: any) => err.extensions?.code === 'USER_NOT_FOUND'
      );

      if (isUserNotFound) {
        nasaLog('WARN', 'AUTH_SERVICE_APP_ROLES', 'User not found on backend via GraphQL for role determination, assigning guest role.', { auth0_id: profile.auth0_id });
      }
      return ['guest'];
    }

    const userSchools: SimplifiedSchool[] = result.data.userSchools;

    if (userSchools && userSchools.length > 0) {
      nasaLog('INFO', 'AUTH_SERVICE_APP_ROLES', `Assigning admin role to user ${profile.auth0_id} (has ${userSchools.length} schools).`, {
        userId: profile._id || 'unknown',
        auth0_id: profile.auth0_id,
        schoolCount: userSchools.length,
        schoolNames: userSchools.map((s: SimplifiedSchool) => s.name)
      });
      return ['admin'];
    } else {
      nasaLog('INFO', 'AUTH_SERVICE_APP_ROLES', `Assigning guest role to user ${profile.auth0_id} (no schools assigned).`, {
        userId: profile._id || 'unknown',
        auth0_id: profile.auth0_id,
        schoolCount: 0
      });
      return ['guest'];
    }

  } catch (error: any) {
    nasaLog('CRIT', 'AUTH_SERVICE_APP_ROLES', 'Unhandled exception during GraphQL role determination', {
      auth0_id: profile.auth0_id,
      errorMessage: error.message,
      errorName: error.name,
      stackTrace: error.stack
    });
    return ['guest']; // Critical failure, default to guest
  }
};


// ================================================================================
// BACKEND (GRAPHQL) INTERACTION FUNCTIONS
// ================================================================================

/**
 * Fetches a user's profile from your backend GraphQL API by their Auth0 ID.
 * This function utilizes the provided Apollo Client instance.
 * @param {string} auth0_id - The user's Auth0 unique identifier.
 * @param {ApolloClient<any>} apolloClient - The Apollo Client instance for GraphQL queries.
 * @returns {Promise<UserProfile | null>} The user's profile or null if not found/error.
 */
export const getUserFromDB = async (
  auth0_id: string,
  apolloClient: ApolloClient<any>
): Promise<UserProfile | null> => {
  nasaLog('DEBUG', 'AUTH_SERVICE_GRAPHQL', 'Initiating backend user lookup via GraphQL query', { auth0_id });

  try {
    const { data, error, errors } = await apolloClient.query({
      query: GET_USER_BY_AUTH0_ID,
      variables: { auth0_id },
      fetchPolicy: 'network-only', // Always fetch from network to get latest data
      errorPolicy: 'all' // Allows for partial data with errors
    });

    if (error || errors) {
      nasaLog('WARN', 'AUTH_SERVICE_GRAPHQL', 'GraphQL query for userByAuth0Id returned errors/partial data', {
        auth0_id,
        apolloError: error?.message,
        graphQLErrors: errors?.map((e: any) => ({ message: e.message, code: e.extensions?.code })),
        operation: 'getUserFromDB'
      });
    }

    const user = data?.userByAuth0Id ?? null;
    if (user) {
      nasaLog('INFO', 'AUTH_SERVICE_GRAPHQL', 'User found in backend database', {
        userId: user._id,
        auth0_id: user.auth0_id,
        email: user.email,
        schoolCount: user.schools?.length || 0
      });
    } else {
      nasaLog('NOTICE', 'AUTH_SERVICE_GRAPHQL', 'User not found in backend database', { auth0_id });
    }

    return user;
  } catch (err: any) {
    nasaLog('ERROR', 'AUTH_SERVICE_GRAPHQL', 'Backend user lookup failed unexpectedly', {
      auth0_id,
      errorMessage: err.message,
      errorName: err.name,
      graphQLErrors: err.graphQLErrors?.map((e: any) => e.message),
      networkError: err.networkError?.message,
      stackTrace: err.stack,
      operation: 'getUserFromDB'
    });
    return null; // Return null on critical failure to allow flow to continue
  }
};

/**
 * Creates a new user entry in your backend database.
 * @param {Auth0User} auth0User - The user profile returned directly from Auth0.
 * @param {ApolloClient<any>} apolloClient - The Apollo Client instance for GraphQL mutations.
 * @returns {Promise<UserProfile>} The newly created user profile from your backend.
 * @throws {Error} If user creation fails in the backend.
 */
export const createUserInDB = async (
  auth0User: Auth0User,
  apolloClient: ApolloClient<any>
): Promise<UserProfile> => {
  nasaLog('NOTICE', 'AUTH_SERVICE_GRAPHQL', 'Attempting to create new user in backend database', {
    auth0_id: auth0User.sub,
    email: auth0User.email,
    name: auth0User.name
  });

  try {
    const { data, errors } = await apolloClient.mutate({
      mutation: CREATE_USER,
      variables: {
        auth0_id: auth0User.sub,
        email: auth0User.email?.toLowerCase() || '',
        name: auth0User.name || 'Unnamed User',
      },
      errorPolicy: 'all' // Capture partial errors if any
    });

    if (errors || !data?.createUser) {
      const errorMsg = errors?.map((e: any) => e.message).join(', ') || 'No data returned after mutation';
      nasaLog('ERROR', 'AUTH_SERVICE_GRAPHQL', 'Backend user creation failed', {
        auth0_id: auth0User.sub,
        email: auth0User.email,
        mutationErrors: errorMsg,
        operation: 'createUserInDB'
      });
      throw new Error(`User creation failed in backend: ${errorMsg}`);
    }

    nasaLog('INFO', 'AUTH_SERVICE_GRAPHQL', 'User successfully created in backend database', {
      userId: data.createUser._id,
      auth0_id: data.createUser.auth0_id,
      email: data.createUser.email
    });
    return data.createUser;
  } catch (error: any) {
    nasaLog('CRIT', 'AUTH_SERVICE_GRAPHQL', 'Critical failure during backend user creation', {
      auth0_id: auth0User.sub,
      errorMessage: error.message,
      errorName: error.name,
      stackTrace: error.stack,
      action: 'Authentication flow interrupted'
    });
    throw error; // Re-throw to halt session establishment if user cannot be created
  }
};

/**
 * Updates a user's roles in the backend database.
 * @param {string} auth0_id - The user's Auth0 unique identifier.
 * @param {UserRole[]} roles - The array of roles to set for the user.
 * @param {ApolloClient<any>} apolloClient - The Apollo Client instance for GraphQL mutations.
 * @returns {Promise<void>}
 */
export const updateUserRolesInDB = async (
  auth0_id: string,
  roles: UserRole[],
  apolloClient: ApolloClient<any>
): Promise<void> => {
  nasaLog('DEBUG', 'AUTH_SERVICE_GRAPHQL', 'Attempting to update user roles in backend', {
    auth0_id,
    rolesToSet: roles
  });

  try {
    const { errors } = await apolloClient.mutate({
      mutation: UPDATE_USER_ROLES,
      variables: {
        auth0_id,
        roles,
      },
      errorPolicy: 'all'
    });

    if (errors) {
      const errorMsg = errors.map((e: any) => e.message).join(', ') || 'Unknown error during role update';
      nasaLog('ERROR', 'AUTH_SERVICE_GRAPHQL', 'Backend user role update failed', {
        auth0_id,
        rolesAttempted: roles,
        mutationErrors: errorMsg,
        operation: 'updateUserRolesInDB'
      });
      throw new Error(`Failed to update user roles in backend: ${errorMsg}`);
    }

    nasaLog('INFO', 'AUTH_SERVICE_GRAPHQL', 'User roles successfully updated in backend database', {
      auth0_id,
      updatedRoles: roles
    });
  } catch (error: any) {
    nasaLog('WARN', 'AUTH_SERVICE_GRAPHQL', 'Failed to update user roles in DB', {
      auth0_id,
      rolesAttempted: roles,
      errorMessage: error.message,
      errorName: error.name,
      stackTrace: error.stack,
      action: 'Proceeding, but roles in DB might be inconsistent'
    });
    // Do not re-throw here, as roles might be handled client-side or during next login.
    // This allows the session to establish even if role sync fails.
  }
};

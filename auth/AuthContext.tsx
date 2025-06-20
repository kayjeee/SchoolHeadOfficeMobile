/**
 * AUTHENTICATION CONTEXT PROVIDER
 *
 * NASA-STYLE LOGGING STANDARDS:
 * [SEVERITY] [TIMESTAMP] [MODULE] :: [MESSAGE] [CONTEXT]
 *
 * Authentication Flow:
 * 1. Authenticate user via Auth0 SDK
 * 2. Fetch Auth0 user profile
 * 3. Retrieve Auth0 Management API token
 * 4. Fetch Auth0 roles (RBAC permissions)
 * 5. Check/load user from backend database (includes fetching schools)
 * 6. Create user in DB if not found
 * 7. Determine app-level roles (now with an additional, explicit GraphQL call for schools)
 * 8. Update user roles in backend (merging Auth0 and app-level roles)
 * 9. Set Apollo Client Authorization header
 * 10. Set user in React context and return user profile
 *
 * @author Kagiso
 * @version 6.8.0  // Integrated Apollo Client token update in establishSession
 */

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  ReactNode,
} from 'react';
import { useApolloClient, gql } from '@apollo/client';
import Auth0, { Credentials, User as Auth0User } from 'react-native-auth0';
import { Platform } from 'react-native';
import { UserProfile, UserRole } from '../src/types/User'; // Assuming these types are correctly defined
import { updateApolloClient } from '../apollo/client'; // Import the updateApolloClient function

// ==================================================================================
// NASA-STYLE LOGGING SYSTEM
// ==================================================================================
/**
 * NASA-compliant logging function that creates structured, searchable log entries
 *
 * @param {string} severity - Log severity level (EMERG, ALERT, CRIT, ERROR, WARN, NOTICE, INFO, DEBUG)
 * @param {string} module - Source module/component name
 * @param {string} message - Human-readable log message
 * @param {object} [context] - Additional structured data (optional)
 *
 * @example
 * nasaLog('INFO', 'AUTH_PROVIDER', 'User logged in', { userId: 'abc1234' });
 */
const nasaLog = (severity: string, module: string, message: string, context?: object) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    severity,
    module,
    message,
    ...context
  };
  console.log(JSON.stringify(logEntry));
};

// ==================================================================================
// AUTH0 CONFIGURATION
// ==================================================================================
nasaLog('INFO', 'AUTH_CONFIG', 'Initializing Auth0 Configuration', {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
  platform: Platform.OS,
});

const auth0Config = {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
  // Dynamic redirect URI based on platform for React Native
  redirectUri: Platform.select({
    ios: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/ios/com.schoolheadofficemobile/callback',
    android: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/android/com.schoolheadofficemobile/callback',
  }),
};

// ==================================================================================
// GRAPHQL QUERIES & MUTATIONS
// ==================================================================================
nasaLog('INFO', 'GRAPHQL_CLIENT', 'Defining GraphQL Queries and Mutations', {
  queries: ['GET_USER_BY_AUTH0_ID'],
  mutations: ['CREATE_USER', 'UPDATE_USER_ROLES'],
  schemaFields: ['_id', 'auth0_id', 'email', 'name', 'roles', 'schools'],
});

/**
 * GraphQL Query to fetch a user by their Auth0 ID.
 * This query also populates the 'schools' associated with the user,
 * which is crucial for determining app-level roles.
 */
const GET_USER_BY_AUTH0_ID = gql`
  query GetUserByAuth0Id($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      auth0_id
      email
      name
      roles
      schools {
        _id
        name
      }
    }
  }
`;

/**
 * GraphQL Mutation to create a new user in the backend database.
 * This mutation is called when a user logs in for the first time
 * and doesn't exist in the system.
 */
const CREATE_USER = gql`
  mutation CreateUser($auth0_id: String!, $email: String!, $name: String!) {
    createUser(data: { auth0_id: $auth0_id, email: $email, name: $name }) {
      _id
      auth0_id
      email
      name
      roles
      schools { # Ensure schools are returned even on creation to maintain consistency
        _id
        name
      }
    }
  }
`;

/**
 * GraphQL Mutation to update a user's roles in the backend database.
 * This is used to persist application-level roles derived from business logic
 * and Auth0 roles.
 */
const UPDATE_USER_ROLES = gql`
  mutation UpdateUserRoles($auth0_id: String!, $roles: [String!]!) {
    updateUserRoles(auth0_id: $auth0_id, roles: $roles) {
      _id
      roles
    }
  }
`;

// ==================================================================================
// AUTHENTICATION CONTEXT INTERFACE
// ==================================================================================
/**
 * Defines the shape of the authentication context provided to consumers.
 */
interface AuthContextType {
  user: UserProfile | null;     // The currently logged-in user's profile
  isLoading: boolean;           // Indicates if an authentication operation is in progress
  auth0: Auth0;                 // Auth0 SDK instance for direct use (e.g., login screen)
  /**
   * Establishes a user session after successful Auth0 login.
   * Fetches/creates user in backend, determines roles, and sets context.
   * @param {Credentials} credentials - Auth0 credentials (accessToken, idToken, etc.)
   * @returns {Promise<UserProfile | null>} The full user profile or null on failure.
   */
  establishSession: (credentials: Credentials) => Promise<UserProfile | null>;
  /**
   * Logs out the current user, clears session, and resets context.
   * @returns {Promise<void>}
   */
  logout: () => Promise<void>;
}

// ==================================================================================
// AUTHENTICATION CONTEXT CREATION
// ==================================================================================
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ==================================================================================
// AUTHENTICATION PROVIDER COMPONENT
// ==================================================================================
/**
 * AuthProvider component which manages the authentication state and provides
 * authentication-related functions to its children components via React Context.
 */
export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // useApolloClient provides access to the Apollo Client instance configured for the app.
  const client = useApolloClient();
  // Memoize Auth0 instance to prevent re-creation on every render
  const auth0 = useMemo(() => new Auth0(auth0Config), []);

  // ================================================================================
  // AUTH0 MANAGEMENT API INTERACTION FUNCTIONS
  // ================================================================================

  /**
   * Fetches an Auth0 Management API token using client credentials.
   * This token is required to query Auth0's management API for user roles.
   * @returns {Promise<string>} The management API access token.
   * @throws {Error} If token fetch fails.
   */
  const fetchManagementToken = async (): Promise<string> => {
    nasaLog('DEBUG', 'AUTH_API', 'Requesting Auth0 Management API token');

    try {
      // NOTE: Client ID and Client Secret here are for the Auth0 Management API,
      // which is typically different from your regular application's client ID.
      // These should ideally be stored securely (e.g., environment variables or secrets manager)
      // and not hardcoded directly in client-side code for production.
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
        nasaLog('ERROR', 'AUTH_API', 'Management token fetch failed', {
          status: res.status,
          statusText: res.statusText,
          errorResponse: errorBody,
          operation: 'fetchManagementToken'
        });
        throw new Error(`Auth0 Management API token fetch failed: HTTP ${res.status} - ${errorBody}`);
      }

      const data = await res.json();
      nasaLog('INFO', 'AUTH_API', 'Management token received successfully', {
        tokenLength: data.access_token?.length || 0,
        expiresIn: data.expires_in,
        tokenType: data.token_type
      });
      return data.access_token;
    } catch (error: any) {
      nasaLog('CRIT', 'AUTH_API', 'Critical failure during Auth0 Management API token fetch', {
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        action: 'Impacts Auth0 role synchronization'
      });
      throw error; // Re-throw to indicate a critical problem
    }
  };

  /**
   * Fetches user roles directly from Auth0's Management API.
   * These are roles assigned within Auth0's RBAC system.
   * @param {string} token - Auth0 Management API access token.
   * @param {string} userId - The Auth0 user ID (e.g., 'auth0|abcdef123').
   * @returns {Promise<string[]>} An array of role names from Auth0.
   * @throws {Error} If role fetch fails.
   */
  const fetchUserRoles = async (token: string, userId: string): Promise<string[]> => {
    nasaLog('DEBUG', 'AUTH_API', 'Fetching Auth0 RBAC roles for user', { userId });

    try {
      const res = await fetch(`https://${auth0Config.domain}/api/v2/users/${userId}/roles`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorBody = await res.text();
        nasaLog('ERROR', 'AUTH_API', 'Auth0 role fetch failed', {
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
      nasaLog('INFO', 'AUTH_API', 'Auth0 RBAC roles retrieved successfully', {
        userId,
        roles: roleNames,
        count: roleNames.length
      });
      return roleNames;
    } catch (error: any) {
      nasaLog('ERROR', 'AUTH_API', 'Failed to fetch Auth0 roles', {
        userId,
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        action: 'Proceeding without Auth0 RBAC roles' // Indicate how the app handles this
      });
      // Return empty array on failure, allowing the authentication flow to continue
      return [];
    }
  };

  // ================================================================================
  // APPLICATION-LEVEL ROLE DETERMINATION (ASYNCHRONOUS)
  // ================================================================================
  /**
   * Determines application-level roles for a user by fetching their associated schools
   * from the backend GraphQL API.
   *
   * This function now makes an asynchronous call to the GraphQL server.
   *
   * @param {UserProfile | null} profile - The user's profile object, must contain `auth0_id`.
   * @returns {Promise<UserRole[]>} A promise that resolves to an array of assigned roles.
   */
  const determineAppRoles = async (profile: UserProfile | null): Promise<UserRole[]> => {
    const GRAPHQL_ENDPOINT = 'http://localhost:4000/graphql'; // Your GraphQL endpoint

    // Case 1: New user or user profile not provided
    if (!profile || !profile.auth0_id) {
      nasaLog('INFO', 'APP_ROLES', 'Assigning guest role due to missing or incomplete user profile', {
        reason: profile ? 'User profile missing auth0_id' : 'User profile not found (new user)'
      });
      return ['guest'];
    }

    nasaLog('INFO', 'APP_ROLES', `Fetching schools for user ${profile.auth0_id} via GraphQL to determine roles.`, {
      auth0_id: profile.auth0_id,
      operation: 'determineAppRoles_graphql_fetch'
    });

    try {
      // Define the GraphQL query to fetch user schools
      const graphqlQuery = {
        query: `
          query GetUserSchools($auth0Id: String!) {
            userSchools(auth0_id: $auth0Id) {
              _id
              name
            }
          }
        `,
        variables: {
          auth0Id: profile.auth0_id,
        },
      };

      // Make the HTTP POST request to the GraphQL endpoint
      const response = await fetch(GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${yourAuthToken}` // Add if your GraphQL endpoint requires authentication
        },
        body: JSON.stringify(graphqlQuery),
      });

      // Handle network or server errors for the fetch request itself
      if (!response.ok) {
        const errorText = await response.text();
        nasaLog('ERROR', 'APP_ROLES', 'GraphQL fetch failed with HTTP error', {
          auth0_id: profile.auth0_id,
          status: response.status,
          statusText: response.statusText,
          responseText: errorText.substring(0, 500) // Log part of the response to avoid too much data
        });
        // Fallback to guest role if GraphQL fetch fails unexpectedly
        return ['guest'];
      }

      const result = await response.json();

      // Check for GraphQL errors (errors array in the response)
      if (result.errors) {
        nasaLog('ERROR', 'APP_ROLES', 'GraphQL response contained errors', {
          auth0_id: profile.auth0_id,
          graphqlErrors: result.errors.map((err: any) => ({
            message: err.message,
            code: err.extensions?.code,
            path: err.path
          })),
        });

        // Specifically handle 'USER_NOT_FOUND' from GraphQL
        const isUserNotFound = result.errors.some(
          (err: any) => err.extensions?.code === 'USER_NOT_FOUND'
        );

        if (isUserNotFound) {
          nasaLog('WARN', 'APP_ROLES', 'User not found on backend via GraphQL, assigning guest role.', { auth0_id: profile.auth0_id });
          return ['guest'];
        }

        // For other GraphQL errors, fall back to guest or throw
        return ['guest']; // Or re-throw new Error('GraphQL error encountered') if strict
      }

      const userSchools = result.data.userSchools;

      // Based on business logic: if user has any schools, they are 'admin', else 'guest'
      if (userSchools && userSchools.length > 0) {
        nasaLog('INFO', 'APP_ROLES', `Assigning admin role to user ${profile.auth0_id} (has ${userSchools.length} schools).`, {
          userId: profile._id || 'unknown',
          auth0_id: profile.auth0_id,
          schoolCount: userSchools.length,
          schoolNames: userSchools.map((s: any) => s.name)
        });
        return ['admin'];
      } else {
        nasaLog('INFO', 'APP_ROLES', `Assigning guest role to user ${profile.auth0_id} (no schools assigned).`, {
          userId: profile._id || 'unknown',
          auth0_id: profile.auth0_id,
          schoolCount: 0
        });
        return ['guest'];
      }

    } catch (error: any) {
      nasaLog('CRIT', 'APP_ROLES', 'Unhandled exception during GraphQL role determination', {
        auth0_id: profile.auth0_id,
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack
      });
      // Critical failure, default to guest to prevent blocking access completely
      return ['guest'];
    }
  };

  // ================================================================================
  // BACKEND (GRAPHQL) INTERACTION FUNCTIONS
  // ================================================================================

  /**
   * Fetches a user's profile from your backend GraphQL API by their Auth0 ID.
   * This also retrieves associated schools.
   * @param {string} auth0_id - The user's Auth0 unique identifier.
   * @returns {Promise<UserProfile | null>} The user's profile or null if not found/error.
   */
  const getUserFromDB = async (auth0_id: string): Promise<UserProfile | null> => {
    nasaLog('DEBUG', 'GRAPHQL_DB', 'Initiating backend user lookup via GraphQL query', { auth0_id });

    try {
      const { data, error, errors } = await client.query({
        query: GET_USER_BY_AUTH0_ID,
        variables: { auth0_id },
        fetchPolicy: 'network-only', // Always fetch from network to get latest data
        errorPolicy: 'all' // Allows for partial data with errors
      });

      if (error || errors) {
        nasaLog('WARN', 'GRAPHQL_DB', 'GraphQL query for userByAuth0Id returned errors/partial data', {
          auth0_id,
          apolloError: error?.message,
          graphQLErrors: errors?.map((e: any) => ({ message: e.message, code: e.extensions?.code })),
          operation: 'getUserFromDB'
        });
      }

      const user = data?.userByAuth0Id ?? null;
      if (user) {
        nasaLog('INFO', 'GRAPHQL_DB', 'User found in backend database', {
          userId: user._id,
          auth0_id: user.auth0_id,
          email: user.email,
          schoolCount: user.schools?.length || 0
        });
      } else {
        nasaLog('NOTICE', 'GRAPHQL_DB', 'User not found in backend database', { auth0_id });
      }

      return user;
    } catch (err: any) {
      nasaLog('ERROR', 'GRAPHQL_DB', 'Backend user lookup failed unexpectedly', {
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
   * @returns {Promise<UserProfile>} The newly created user profile from your backend.
   * @throws {Error} If user creation fails in the backend.
   */
  const createUserInDB = async (auth0User: Auth0User): Promise<UserProfile> => {
    nasaLog('NOTICE', 'GRAPHQL_DB', 'Attempting to create new user in backend database', {
      auth0_id: auth0User.sub,
      email: auth0User.email,
      name: auth0User.name
    });

    try {
      const { data, errors } = await client.mutate({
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
        nasaLog('ERROR', 'GRAPHQL_DB', 'Backend user creation failed', {
          auth0_id: auth0User.sub,
          email: auth0User.email,
          mutationErrors: errorMsg,
          operation: 'createUserInDB'
        });
        throw new Error(`User creation failed in backend: ${errorMsg}`);
      }

      nasaLog('INFO', 'GRAPHQL_DB', 'User successfully created in backend database', {
        userId: data.createUser._id,
        auth0_id: data.createUser.auth0_id,
        email: data.createUser.email
      });
      return data.createUser;
    } catch (error: any) {
      nasaLog('CRIT', 'GRAPHQL_DB', 'Critical failure during backend user creation', {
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
   * @returns {Promise<void>}
   * @throws {Error} If role update fails.
   */
  const updateUserRolesInDB = async (auth0_id: string, roles: UserRole[]): Promise<void> => {
    nasaLog('DEBUG', 'GRAPHQL_DB', 'Attempting to update user roles in backend', {
      auth0_id,
      rolesToSet: roles
    });

    try {
      const { errors } = await client.mutate({
        mutation: UPDATE_USER_ROLES,
        variables: {
          auth0_id,
          roles,
        },
        errorPolicy: 'all'
      });

      if (errors) {
        const errorMsg = errors.map((e: any) => e.message).join(', ') || 'Unknown error during role update';
        nasaLog('ERROR', 'GRAPHQL_DB', 'Backend user role update failed', {
          auth0_id,
          rolesAttempted: roles,
          mutationErrors: errorMsg,
          operation: 'updateUserRolesInDB'
        });
        throw new Error(`Failed to update user roles in backend: ${errorMsg}`);
      }

      nasaLog('INFO', 'GRAPHQL_DB', 'User roles successfully updated in backend database', {
        auth0_id,
        updatedRoles: roles
      });
    } catch (error: any) {
      nasaLog('WARN', 'GRAPHQL_DB', 'Failed to update user roles in DB', {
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

  // ================================================================================
  // MAIN AUTHENTICATION FLOW
  // ================================================================================

  /**
   * Orchestrates the entire session establishment process after Auth0 authentication.
   * This is the core logic that connects Auth0 with your backend user management.
   * @param {Credentials} credentials - Auth0 authentication credentials.
   * @returns {Promise<UserProfile | null>} The complete user profile once session is established.
   */
  const establishSession = async (credentials: Credentials): Promise<UserProfile | null> => {
    nasaLog('INFO', 'AUTH_FLOW', 'Session establishment process initiated', {
      accessTokenLength: credentials.accessToken?.length || 0,
      idTokenLength: credentials.idToken?.length || 0
    });
    setIsLoading(true);

    try {
      // Step 1: Get Auth0 user profile (basic info from IdP)
      nasaLog('DEBUG', 'AUTH_FLOW', 'Fetching Auth0 user info from credentials');
      const auth0User = await auth0.auth.userInfo({ token: credentials.accessToken });

      if (!auth0User || !auth0User.sub || !auth0User.email) {
        nasaLog('ALERT', 'AUTH_FLOW', 'Crucial Auth0 user info (sub or email) is missing', { auth0User });
        throw new Error('Auth0 user data (sub or email) is incomplete');
      }

      nasaLog('INFO', 'AUTH_FLOW', 'Auth0 user profile received', {
        auth0_id: auth0User.sub,
        email: auth0User.email,
        name: auth0User.name || 'N/A'
      });

      // Step 2 & 3: Get Management API token and fetch Auth0 RBAC roles
      // These are optional for core flow, so handle errors by returning empty array
      let managementToken = '';
      try {
        managementToken = await fetchManagementToken();
      } catch (err: any) {
        nasaLog('WARN', 'AUTH_FLOW', 'Failed to get Auth0 Management Token, Auth0 RBAC roles may be incomplete.', { errorMessage: err.message });
      }

      let auth0Roles: string[] = [];
      if (managementToken) {
        try {
          auth0Roles = await fetchUserRoles(managementToken, auth0User.sub);
        } catch (err: any) {
          nasaLog('WARN', 'AUTH_FLOW', 'Failed to fetch Auth0 RBAC roles, proceeding without them.', { userId: auth0User.sub, errorMessage: err.message });
        }
      } else {
        nasaLog('WARN', 'AUTH_FLOW', 'Skipping Auth0 RBAC role fetch as management token is unavailable.');
      }

      // Step 4: Update Apollo Client with the accessToken for authenticated GraphQL requests
      if (credentials.accessToken) {
        nasaLog('DEBUG', 'AUTH_FLOW', 'Updating Apollo Client with access token for authenticated requests.');
        updateApolloClient(credentials.accessToken);
        nasaLog('INFO', 'AUTH_FLOW', 'Apollo Client successfully configured with access token.');
      } else {
        nasaLog('WARN', 'AUTH_FLOW', 'Access token not available from credentials. Apollo Client will make unauthenticated requests.');
      }

      // Step 5: Check if user exists in your backend database
      nasaLog('INFO', 'AUTH_FLOW', 'Querying backend for user existence', { auth0_id: auth0User.sub });
      let appUser = await getUserFromDB(auth0User.sub);
      const isNewUser = !appUser;

      nasaLog('INFO', 'AUTH_FLOW', isNewUser ? 'User not found in DB. Initiating creation.' : 'User found in DB.', {
        auth0_id: auth0User.sub,
        backendUserId: appUser?._id || 'N/A'
      });

      // Step 6: Create user in DB if they don't exist
      if (isNewUser) {
        appUser = await createUserInDB(auth0User);
        if (!appUser) {
          nasaLog('CRIT', 'AUTH_FLOW', 'Failed to create user in DB, halting session establishment.', { auth0_id: auth0User.sub });
          throw new Error('Failed to create user in backend database.');
        }
        nasaLog('INFO', 'AUTH_FLOW', 'New user successfully provisioned in backend', {
          newBackendUserId: appUser._id,
          email: appUser.email
        });
      }

      // Step 7: Determine application-level roles based on backend data (schools)
      // This will now trigger its own GraphQL call for schools
      nasaLog('DEBUG', 'AUTH_FLOW', 'Calculating application-specific roles for user using an explicit GraphQL call.', {
        auth0_id: auth0User.sub,
        // Note: appUser.schools is already available here from getUserFromDB,
        // but determineAppRoles will re-fetch it based on the provided logic.
        existingSchoolsFromDB: appUser?.schools?.length || 0
      });
      const appRoles = await determineAppRoles(appUser); // Await the async function
      nasaLog('INFO', 'AUTH_FLOW', 'Application-level roles determined', { appRoles });

      // Step 8: Merge all roles (Auth0 + App-level) and update in backend
      // Use a Set to ensure unique roles
      const allRolesSet = new Set([...appRoles, ...auth0Roles, ...(appUser?.roles || [])]);
      const allRoles = Array.from(allRolesSet) as UserRole[];
      nasaLog('DEBUG', 'AUTH_FLOW', 'Consolidating all roles and updating backend', {
        auth0_id: auth0User.sub,
        auth0Roles,
        appRoles,
        finalRolesToUpdate: allRoles
      });
      await updateUserRolesInDB(auth0User.sub, allRoles);
      nasaLog('INFO', 'AUTH_FLOW', 'User roles synchronized with backend', {
        syncedRoles: allRoles
      });


      // Step 9: Assemble final user profile for the context
      nasaLog('DEBUG', 'AUTH_FLOW', 'Constructing final UserProfile for context state');
      // Ensure appUser is not null before using it, or provide fallbacks
      const finalUser: UserProfile = {
        _id: appUser?._id || 'unknown_id', // Fallback for _id
        auth0_id: auth0User.sub,
        email: appUser?.email || auth0User.email || '', // Prioritize backend email
        name: appUser?.name || auth0User.name || 'Unnamed User', // Prioritize backend name
        roles: allRoles, // Use the merged and updated roles
        schools: appUser?.schools || [], // Use schools from backend appUser (already fetched by getUserFromDB)
        createdAt: appUser?.createdAt || new Date().toISOString(), // Fallback if missing
        updatedAt: appUser?.updatedAt || new Date().toISOString(), // Fallback if missing
      };
      nasaLog('INFO', 'AUTH_FLOW', 'Final UserProfile ready for context', {
        userId: finalUser._id,
        email: finalUser.email,
        roles: finalUser.roles,
        schoolsCount: finalUser.schools?.length || 0
      });

      // Step 10: Set user in React context
      setUser(finalUser);
      nasaLog('NOTICE', 'AUTH_FLOW', 'User session successfully established', {
        userId: finalUser._id,
        auth0_id: finalUser.auth0_id,
        isNewUser,
        currentRoles: finalUser.roles
      });

      return finalUser; // Return the fully established user profile

    } catch (error: any) {
      nasaLog('ERROR', 'AUTH_FLOW', 'Session establishment failed at a critical step', {
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        action: 'Resetting user state and returning null'
      });
      // Reset user state on any critical failure during session establishment
      setUser(null);
      // Clear token from Apollo Client on session failure
      nasaLog('INFO', 'AUTH_FLOW', 'Clearing Apollo Client Authorization token due to session failure.');
      updateApolloClient(null);
      return null;
    } finally {
      // Ensure isLoading is reset regardless of success or failure
      setIsLoading(false);
      nasaLog('DEBUG', 'AUTH_FLOW', 'Session establishment flow completed (finally block)');
    }
  };

  /**
   * Handles user logout: clears Auth0 session and resets local user state.
   */
  const logout = async () => {
    nasaLog('INFO', 'AUTH_FLOW', 'Logout process initiated');

    try {
      // Clear Auth0 web session
      await auth0.webAuth.clearSession();
      // Clear Apollo Client's Authorization header
      nasaLog('DEBUG', 'AUTH_FLOW', 'Clearing Apollo Client Authorization token on logout.');
      updateApolloClient(null);
      // Reset local user state
      setUser(null);
      nasaLog('NOTICE', 'AUTH_FLOW', 'User successfully logged out and session cleared');
    } catch (err: any) {
      nasaLog('ERROR', 'AUTH_FLOW', 'Logout failed during Auth0 session clear', {
        errorMessage: err.message,
        errorName: err.name,
        stackTrace: err.stack
      });
      // Even if clearing session fails, try to reset local state to ensure app reflects logged out state
      setUser(null);
      // Attempt to clear token from Apollo Client even on logout failure
      nasaLog('WARN', 'AUTH_FLOW', 'Attempting to clear Apollo Client Authorization token despite logout error.');
      updateApolloClient(null);
    }
  };

  // ================================================================================
  // RENDER CONTEXT PROVIDER
  // ================================================================================
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        auth0,
        establishSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ==================================================================================
// CUSTOM HOOK FOR CONSUMING AUTH CONTEXT
// ==================================================================================
/**
 * Custom hook to easily consume the authentication context.
 * Throws an error if used outside of an AuthProvider.
 * @returns {AuthContextType} The authentication context object.
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    nasaLog('CRIT', 'AUTH_HOOK', 'useAuth hook called outside of AuthProvider', {
      issue: 'Programming Error',
      action: 'Throwing Error'
    });
    throw new Error('useAuth must be used within an AuthProvider');
  }
  nasaLog('DEBUG', 'AUTH_HOOK', 'useAuth hook consumed successfully');
  return context;
};

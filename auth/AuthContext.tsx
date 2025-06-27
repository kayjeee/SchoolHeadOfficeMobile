/**
 * ==================================================================================
 * AUTHENTICATION MODULE - REACT CONTEXT PROVIDER
 * ==================================================================================
 *
 * This file defines the React Context and Provider for managing the application's
 * authentication state. It orchestrates the authentication flow by utilizing
 * reusable functions from the `authService.ts` to interact with Auth0 and the
 * backend GraphQL server.
 *
 * Authentication Flow (High-Level Orchestration):
 * 1. Authenticate user via Auth0 SDK.
 * 2. Fetch Auth0 user profile.
 * 3. Retrieve Auth0 Management API token.
 * 4. Fetch Auth0 roles (RBAC permissions).
 * 5. Check/load user from backend database (includes fetching schools).
 * 6. Create user in DB if not found.
 * 7. Determine app-level roles (using explicit GraphQL call from service).
 * 8. Update user roles in backend (merging Auth0 and app-level roles).
 * 9. Set Apollo Client Authorization header for subsequent requests.
 * 10. Set user in React context and return user profile.
 *
 * @author Kagiso
 * @version 6.9.0 // Refactored to use authService, Apollo Client update, and improved logging
 * @created 2025-06-21
 */

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  ReactNode,
} from 'react';
import { useApolloClient } from '@apollo/client';
import Auth0, { Credentials, User as Auth0User } from 'react-native-auth0';
import { UserProfile, UserRole } from '../src/types/User'; // Assuming these types are correctly defined
import { updateApolloClientToken } from '../apollo/client'; // Import the updateApolloClient function
import { nasaLog } from './nasaLogger'; // Import NASA-style logger
import { auth0Config } from './auth0Config'; // Import Auth0 configuration
import {
  fetchManagementToken,
  fetchUserRoles,
  determineAppRoles,
  getUserFromDB, // Renamed from authService.getUserFromDB in your problem description
  createUserInDB,
  updateUserRolesInDB,
} from './authService'; // Import functions from the authService layer

// ==================================================================================
// AUTHENTICATION CONTEXT INTERFACE
// ==================================================================================
/**
 * Defines the shape of the authentication context provided to consumers.
 * This interface ensures type safety for the `value` prop of the AuthContext.Provider.
 */
interface AuthContextType {
  user: UserProfile | null; // The currently logged-in user's profile, or null if not authenticated.
  isLoading: boolean; // Boolean indicating if an authentication-related operation is currently in progress.
  auth0: Auth0; // The Auth0 SDK instance, allowing direct interaction (e.g., for login/signup UI).
  /**
   * Initiates and manages the user session after successful Auth0 login.
   * This involves fetching/creating user data in the backend, determining roles,
   * setting Apollo Client headers, and updating the global user state.
   * @param {Credentials} credentials - Auth0 authentication credentials (e.g., accessToken, idToken).
   * @returns {Promise<UserProfile | null>} A Promise that resolves to the fully established
   * UserProfile, or null if the session establishment fails.
   */
  establishSession: (credentials: Credentials) => Promise<UserProfile | null>;
  /**
   * Simplified session initialization for existing Auth0 users.
   * This function focuses on loading user data from the backend and setting up the context state.
   * @param {Auth0User} auth0User - Auth0 user object obtained from authentication.
   * @returns {Promise<UserProfile | null>} A Promise that resolves to the UserProfile or null if initialization fails.
   */
  initializeSession: (auth0User: Auth0User) => Promise<UserProfile | null>; // Corrected: only type signature here
  /**
   * Handles user logout. This clears the Auth0 session and resets the local
   * authentication state, including removing the user profile and Apollo Client token.
   * @returns {Promise<void>} A Promise that resolves when the logout process is complete.
   */
  logout: () => Promise<void>;
}

// ==================================================================================
// AUTHENTICATION CONTEXT CREATION
// ==================================================================================
/**
 * Creates the React Context object. Consumers of this context (`useAuth` hook)
 * will receive the `AuthContextType` defined above.
 */
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ==================================================================================
// AUTHENTICATION PROVIDER COMPONENT
// ==================================================================================
/**
 * `AuthProvider` is a React component that serves as the central hub for authentication
 * management in the application. It maintains the user's authentication state,
 * orchestrates the entire authentication flow (from Auth0 login to backend synchronization),
 * and provides this state and related functions to its child components via React Context.
 *
 * It uses `useState` for `user` and `isLoading` state, `useMemo` for the Auth0 SDK instance,
 * and `useApolloClient` to interact with the global Apollo Client instance.
 *
 * @param {object} props - The component's props.
 * @param {ReactNode} props.children - The child components that will have access to the authentication context.
 * @returns {JSX.Element} The `AuthContext.Provider` wrapping the children.
 */
export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  // State for the authenticated user profile and loading status
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Access the Apollo Client instance configured for the application.
  // This client will be passed to service functions for GraphQL operations.
  const apolloClient = useApolloClient();

  // Memoize the Auth0 SDK instance to ensure it's created only once.
  // This prevents unnecessary re-initializations on re-renders.
  const auth0 = useMemo(() => new Auth0(auth0Config), []);

  /**
   * Simplified session initialization for existing Auth0 users.
   * This function focuses on loading user data from the backend and setting up the context state.
   * It's designed for scenarios where you already have an Auth0User object and just need to
   * initialize the application state without going through the full authentication flow.
   *
   * @param {Auth0User} auth0User - Auth0 user object obtained from authentication.
   * @returns {Promise<UserProfile | null>} A Promise that resolves to the UserProfile or null if initialization fails.
   */
  const initializeSession = async (auth0User: Auth0User): Promise<UserProfile | null> => {
    nasaLog('INFO', 'AUTH_CONTEXT', 'Session initialization process initiated', {
      auth0_id: auth0User.sub,
      email: auth0User.email || 'N/A',
    });

    setIsLoading(true);

    try {
      // Critical check: Ensure core Auth0 user data is available.
      if (!auth0User || !auth0User.sub || !auth0User.email) {
        nasaLog('ALERT', 'AUTH_CONTEXT', 'Crucial Auth0 user info (sub or email) is missing. Session initialization cannot proceed.', { auth0User });
        throw new Error('Auth0 user data (sub or email) is incomplete, unable to initialize session.');
      }

      // Load user profile from backend database
      nasaLog('DEBUG', 'AUTH_CONTEXT', 'Fetching user profile from backend database', {
        auth0_id: auth0User.sub,
      });

      // Corrected call to getUserFromDB, assuming it's directly imported and not on authService object.
      const userProfile = await getUserFromDB(auth0User.sub, apolloClient);

      // Add debug logging for school_ids
      nasaLog('DEBUG', 'AUTH_CONTEXT', 'User from DB', {
        userId: userProfile?._id,
        school_ids: userProfile?.school_ids,
        school_ids_count: userProfile?.school_ids?.length || 0,
        schools_count: userProfile?.schools?.length || 0,
      });

      if (!userProfile) {
        nasaLog('WARN', 'AUTH_CONTEXT', 'User not found in backend database during initialization', {
          auth0_id: auth0User.sub,
          action: 'Returning null - user may need to complete full authentication flow'
        });
        return null;
      }

      // Set user in React context
      setUser(userProfile);

      nasaLog('NOTICE', 'AUTH_CONTEXT', 'User session successfully initialized and context updated.', {
        userId: userProfile._id,
        auth0_id: userProfile.auth0_id,
        email: userProfile.email,
        roles: userProfile.roles,
        schoolsCount: userProfile.schools?.length || 0,
        school_ids_count: userProfile.school_ids?.length || 0,
      });

      return userProfile;

    } catch (error: any) {
      nasaLog('ERROR', 'AUTH_CONTEXT', 'Session initialization failed. Review error details.', {
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        auth0_id: auth0User.sub,
        action: 'Resetting user state and returning null.'
      });

      // Reset user state to null on error
      setUser(null);
      return null;
    } finally {
      // Ensure loading state is reset regardless of success or failure
      setIsLoading(false);
      nasaLog('DEBUG', 'AUTH_CONTEXT', 'Session initialization flow completed (finally block).');
    }
  };

  /**
   * Orchestrates the entire user session establishment process after successful Auth0 authentication.
   * This function connects Auth0 data with your backend user management,
   * determines application roles, and updates the global application state.
   *
   * @param {Credentials} credentials - Authentication credentials obtained from Auth0 (e.g., after `webAuth.authorize`).
   * @returns {Promise<UserProfile | null>} The complete UserProfile object on success, or null on failure.
   */
  const establishSession = async (credentials: Credentials): Promise<UserProfile | null> => {
    nasaLog('INFO', 'AUTH_FLOW', 'Session establishment process initiated', {
      accessTokenLength: credentials.accessToken?.length || 0,
      idTokenLength: credentials.idToken?.length || 0,
    });
    setIsLoading(true); // Set loading state to true at the start of the process

    try {
      // Step 1 & 2: Get Auth0 user profile (basic info from Identity Provider)
      // Uses `auth0.auth.userInfo` which requires the `accessToken`.
      nasaLog('DEBUG', 'AUTH_FLOW', 'Fetching Auth0 user info using access token.');
      const auth0User: Auth0User | null = await auth0.auth.userInfo({ token: credentials.accessToken });

      // Critical check: Ensure core Auth0 user data is available.
      if (!auth0User || !auth0User.sub || !auth0User.email) {
        nasaLog('ALERT', 'AUTH_FLOW', 'Crucial Auth0 user info (sub or email) is missing. Session cannot proceed.', { auth0User });
        throw new Error('Auth0 user data (sub or email) is incomplete, unable to establish session.');
      }

      nasaLog('INFO', 'AUTH_FLOW', 'Auth0 user profile successfully retrieved.', {
        auth0_id: auth0User.sub,
        email: auth0User.email,
        name: auth0User.name || 'N/A',
      });

      // Step 3 & 4: Retrieve Auth0 Management API token and fetch Auth0 RBAC roles.
      // These steps are important for comprehensive role management but are designed
      // to not halt the main authentication flow if they encounter non-critical errors.
      let managementToken = '';
      try {
        managementToken = await fetchManagementToken();
      } catch (err: any) {
        nasaLog('WARN', 'AUTH_FLOW', 'Failed to get Auth0 Management Token. Auth0 RBAC roles may be incomplete.', { errorMessage: err.message });
      }

      let auth0Roles: string[] = [];
      if (managementToken) {
        try {
          auth0Roles = await fetchUserRoles(managementToken, auth0User.sub);
        } catch (err: any) {
          nasaLog('WARN', 'AUTH_FLOW', 'Failed to fetch Auth0 RBAC roles. Proceeding without them for now.', { userId: auth0User.sub, errorMessage: err.message });
        }
      } else {
        nasaLog('WARN', 'AUTH_FLOW', 'Skipping Auth0 RBAC role fetch as management token is unavailable.');
      }

      // Step 9: Set Apollo Client Authorization header for subsequent authenticated GraphQL requests.
      // This is crucial for ensuring all subsequent backend calls are authorized.
      if (credentials.accessToken) {
        nasaLog('DEBUG', 'AUTH_FLOW', 'Updating Apollo Client with access token for authenticated GraphQL requests.');
        updateApolloClientToken(credentials.accessToken);
        nasaLog('INFO', 'AUTH_FLOW', 'Apollo Client successfully configured with access token.');
      } else {
        nasaLog('WARN', 'AUTH_FLOW', 'Access token not available from credentials. Apollo Client will make unauthenticated requests.');
      }

      // Step 5: Check if user exists in your backend database.
      // `getUserFromDB` will use the Apollo Client instance.
      nasaLog('INFO', 'AUTH_FLOW', 'Querying backend database for user existence.', { auth0_id: auth0User.sub });
      let appUser: UserProfile | null = await getUserFromDB(auth0User.sub, apolloClient);
      const isNewUser = !appUser;

      nasaLog('INFO', 'AUTH_FLOW', isNewUser ? 'User not found in DB. Initiating user creation process.' : 'User found in DB. Proceeding with existing profile.', {
        auth0_id: auth0User.sub,
        backendUserId: appUser?._id || 'N/A',
      });

      // Step 6: Create user in DB if they don't exist.
      // If the user is new, `createUserInDB` will register them in your backend.
      if (isNewUser) {
        appUser = await createUserInDB(auth0User, apolloClient);
        if (!appUser) {
          nasaLog('CRIT', 'AUTH_FLOW', 'Failed to create user in backend database. Halting session establishment.', { auth0_id: auth0User.sub });
          throw new Error('Failed to create user in backend database. Authentication cannot complete.');
        }
        nasaLog('INFO', 'AUTH_FLOW', 'New user successfully provisioned in backend database.', {
          newBackendUserId: appUser._id,
          email: appUser.email,
        });
      }

      // Step 7: Determine application-level roles based on backend data (schools).
      // This function makes its *own* GraphQL call for schools.
      // Note: This might be a redundant call if `getUserFromDB` already populated schools
      // and your `determineAppRoles` logic could be synchronous.
      nasaLog('DEBUG', 'AUTH_FLOW', 'Calculating application-specific roles for user using explicit GraphQL call (from determineAppRoles).', {
        auth0_id: auth0User.sub,
        existingSchoolsCountFromDB: appUser?.school_ids?.length || 0, // Schools already fetched by getUserFromDB
      });
      const appRoles: UserRole[] = await determineAppRoles(appUser); // Await the async function
      nasaLog('INFO', 'AUTH_FLOW', 'Application-level roles determined.', { appRoles });

      // Step 8: Merge all roles (Auth0 RBAC + App-level + existing backend roles) and update in backend.
      // Using a `Set` ensures that only unique roles are stored.
      const allRolesSet = new Set([...appRoles, ...auth0Roles, ...(appUser?.roles || [])]);
      const allRoles = Array.from(allRolesSet) as UserRole[];
      nasaLog('DEBUG', 'AUTH_FLOW', 'Consolidating all roles and initiating update in backend.', {
        auth0_id: auth0User.sub,
        auth0RolesFromIdP: auth0Roles,
        appRolesFromLogic: appRoles,
        existingBackendRoles: appUser?.roles || [],
        finalRolesToUpdate: allRoles,
      });
      await updateUserRolesInDB(auth0User.sub, allRoles, apolloClient);
      nasaLog('INFO', 'AUTH_FLOW', 'User roles successfully synchronized with backend database.', {
        syncedRoles: allRoles,
      });

      // Step 10: Assemble final user profile for the React Context state.
      nasaLog('DEBUG', 'AUTH_FLOW', 'Constructing final UserProfile object for context state.');
      // Prioritize backend data (`appUser`) for consistency, fallback to Auth0 user info if backend data is sparse.
      const finalUser: UserProfile = {
        _id: appUser?._id || 'unknown_id', // Backend's MongoDB ID
        auth0_id: auth0User.sub,
        email: appUser?.email || auth0User.email || '',
        name: appUser?.name || auth0User.name || 'Unnamed User',
        roles: allRoles, // Use the final merged and updated roles
        schools: appUser?.schools || [], // Schools fetched from backend (or created with default)
        school_ids: appUser?.school_ids || [], // Add school_ids to final user profile
        createdAt: appUser?.createdAt || new Date().toISOString(), // Fallback for timestamps
        updatedAt: appUser?.updatedAt || new Date().toISOString(), // Fallback for timestamps
      };
      nasaLog('INFO', 'AUTH_FLOW', 'Final UserProfile ready for context.', {
        userId: finalUser._id,
        email: finalUser.email,
        roles: finalUser.roles,
        schoolsCount: finalUser.schools?.length || 0,
        school_ids_count: finalUser.school_ids?.length || 0,
      });

      // Step 10 (cont.): Set user in React context.
      setUser(finalUser);
      nasaLog('NOTICE', 'AUTH_FLOW', 'User session successfully established and context updated.', {
        userId: finalUser._id,
        auth0_id: finalUser.auth0_id,
        isNewUser,
        currentRoles: finalUser.roles,
        school_ids_count: finalUser.school_ids?.length || 0,
      });

      return finalUser; // Return the fully established user profile

    } catch (error: any) {
      // Catch any unhandled errors during the session establishment process.
      nasaLog('ERROR', 'AUTH_FLOW', 'Session establishment failed at a critical step. Review stack trace.', {
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        action: 'Resetting user state and clearing Apollo Client token. Returning null.'
      });
      // Reset user state to null, indicating no active session.
      setUser(null);
      // Clear the Authorization token from Apollo Client to prevent unauthorized subsequent requests.
      updateApolloClientToken(null);
      return null;
    } finally {
      // Ensure loading state is reset regardless of success or failure.
      setIsLoading(false);
      nasaLog('DEBUG', 'AUTH_FLOW', 'Session establishment flow completed (finally block).');
    }
  };

  /**
   * Handles user logout: clears the Auth0 session and resets the local user state.
   * This ensures a complete and clean logout from both Auth0 and the application.
   */
  const logout = async () => {
    nasaLog('INFO', 'AUTH_FLOW', 'Logout process initiated.');

    try {
      // Clear the Auth0 web session. This logs the user out from Auth0 itself.
      await auth0.webAuth.clearSession();
      nasaLog('DEBUG', 'AUTH_FLOW', 'Auth0 web session cleared successfully.');

      // Clear Apollo Client's Authorization header. This is crucial to ensure
      // future GraphQL requests are not sent with outdated or unauthorized tokens.
      nasaLog('DEBUG', 'AUTH_FLOW', 'Clearing Apollo Client Authorization token on logout.');
      updateApolloClientToken(null);

      // Reset the local user state in the React context.
      setUser(null);
      nasaLog('NOTICE', 'AUTH_FLOW', 'User successfully logged out and application state reset.');
    } catch (err: any) {
      nasaLog('ERROR', 'AUTH_FLOW', 'Logout failed during Auth0 session clear. Attempting to reset local state.', {
        errorMessage: err.message,
        errorName: err.name,
        stackTrace: err.stack,
      });
      // Even if Auth0 session clear fails, attempt to reset local state to prevent
      // an inconsistent UI state where the user appears logged in but isn't.
      setUser(null);
      // Attempt to clear token from Apollo Client even on logout failure as a failsafe.
      nasaLog('WARN', 'AUTH_FLOW', 'Attempting to clear Apollo Client Authorization token despite logout error.');
      updateApolloClientToken(null);
    }
  };

  // ================================================================================
  // RENDER CONTEXT PROVIDER
  // ================================================================================
  /**
   * Provides the authentication state and functions to all child components.
   * Any component wrapped by `AuthProvider` can access `user`, `isLoading`,
   * `auth0`, `establishSession`, `initializeSession`, and `logout` via the `useAuth` hook.
   */
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        auth0,
        establishSession,
        initializeSession,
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
 * Custom React Hook `useAuth` for conveniently accessing the authentication context.
 * This hook ensures that `AuthContext` is consumed within an `AuthProvider`,
 * throwing a clear error if used incorrectly.
 * @returns {AuthContextType} The authentication context object containing user state,
 * loading status, Auth0 instance, and session management functions.
 * @throws {Error} If `useAuth` is called outside the scope of an `AuthProvider`.
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  // Runtime check to ensure the hook is used within its provider.
  if (!context) {
    nasaLog('CRIT', 'AUTH_HOOK', 'useAuth hook called outside of AuthProvider. This indicates a programming error.', {
      issue: 'Context not found',
      action: 'Throwing Error to prevent undefined behavior'
    });
    // This error will crash the application if not handled by an Error Boundary in React.
    throw new Error('useAuth must be used within an AuthProvider');
  }
  nasaLog('DEBUG', 'AUTH_HOOK', 'useAuth hook consumed successfully, providing authentication context.');
  return context;
};
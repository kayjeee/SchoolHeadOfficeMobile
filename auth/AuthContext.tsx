// auth/AuthContext.tsx
/**
 * ==================================================================================
 * AUTHENTICATION MODULE - REACT CONTEXT PROVIDER WITH ONBOARDING MANAGEMENT
 * ==================================================================================
 *
 * This file defines the React Context and Provider for managing the application's
 * authentication state and admin onboarding flow. It orchestrates the authentication
 * flow by utilizing reusable functions from the `authService.ts` to interact with
 * Auth0 and the backend GraphQL server, while also managing onboarding status for
 * priority-based role routing.
 *
 * Authentication Flow (High-Level Orchestration):
 * 1. Authenticate user via Auth0 SDK.
 * 2. Fetch Auth0 user profile.
 * 3. Retrieve Auth0 Management API token.
 * 4. Fetch Auth0 roles (RBAC permissions).
 * 5. Check/load user from backend database (includes fetching schools & onboarding status).
 * 6. Create user in DB if not found.
 * 7. Determine app-level roles (using explicit GraphQL call from service).
 * 8. Update user roles in backend (merging Auth0 and app-level roles).
 * 9. Set Apollo Client Authorization header for subsequent requests.
 * 10. Set user in React context and return user profile with onboarding status.
 * 11. Handle admin onboarding routing based on completion status.
 *
 * Onboarding Management Features (NEW):
 * - Track multi-step admin onboarding progress (grades → learners → invites)
 * - Enforce onboarding completion for admin role access
 * - Provide priority-based navigation routing
 * - Comprehensive progress telemetry and validation
 *
 * @author Kagiso
 * @version 7.0.0 // Enhanced with onboarding management, priority routing, and NASA-grade compliance
 * @created 2025-06-21
 * @updated 2025-06-30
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
import { UserProfile, UserRole, OnboardingStatus } from '../src/types/User'; // Enhanced with OnboardingStatus
import { updateApolloClientToken } from '../apollo/client';
import { nasaLog } from './nasaLogger';
import { auth0Config } from './auth0Config';
import {
  fetchManagementToken,
  fetchUserRoles,
  determineAppRoles,
  getUserFromDB,
  createUserInDB,
  updateUserRolesInDB,
  updateUserOnboardingStatus, // Service function for backend onboarding updates
} from './authService';

// ==================================================================================
// ONBOARDING VALIDATION & TELEMETRY UTILITIES
// ==================================================================================

/**
 * Validates the completion status of admin onboarding steps.
 * Implements NASA-grade verification standards with comprehensive error reporting.
 *
 * @param {OnboardingStatus} status - The current onboarding status object
 * @returns {boolean} True if all required onboarding steps are completed
 */
const validateOnboardingCompletion = (status: OnboardingStatus): boolean => {
  nasaLog('DEBUG', 'ONBOARDING_VALIDATION', 'Initiating onboarding completion validation', {
    status,
    validationTimestamp: new Date().toISOString(),
  });

  const errors: string[] = [];
  const requiredSteps = ['createGrades', 'uploadLearners', 'sendInvites'] as const;

  // Systematic validation of each required step
  requiredSteps.forEach(step => {
    if (!status[step]) {
      errors.push(`Missing ${step} completion`);
      nasaLog('WARN', 'ONBOARDING_VALIDATION', `Incomplete onboarding step detected: ${step}`, {
        step,
        currentStatus: status[step],
        severity: 'MEDIUM',
      });
    }
  });

  const isComplete = errors.length === 0;

  nasaLog(
    isComplete ? 'INFO' : 'WARNING',
    'ONBOARDING_VALIDATION',
    isComplete ? 'Onboarding validation successful' : 'Onboarding validation failed',
    {
      isComplete,
      totalErrors: errors.length,
      errors,
      completedSteps: requiredSteps.filter(step => status[step]),
      pendingSteps: requiredSteps.filter(step => !status[step]),
    }
  );

  return isComplete;
};

/**
 * Logs onboarding progress for telemetry and analytics.
 * Provides comprehensive tracking for NASA-grade progress monitoring.
 *
 * @param {string} userId - The user's unique identifier
 * @param {string} step - The current onboarding step
 * @param {OnboardingStatus} status - The complete onboarding status
 */
const logOnboardingProgress = (userId: string, step: string, status: OnboardingStatus): void => {
  const metrics = {
    userId,
    step,
    timestamp: new Date().toISOString(),
    completionPercentage: Object.values(status).filter(Boolean).length / Object.keys(status).length * 100,
    sessionId: `onboard_${Date.now()}`,
    status,
  };

  nasaLog('INFO', 'ONBOARDING_TELEMETRY', 'Progress tracking update', metrics);

  // Additional telemetry for critical steps
  if (step === 'sendInvites' && status.sendInvites) {
    nasaLog('NOTICE', 'ONBOARDING_MILESTONE', 'Admin onboarding completed successfully', {
      userId,
      completionTimestamp: new Date().toISOString(),
      totalSteps: Object.keys(status).length,
      milestone: 'ONBOARDING_COMPLETE',
    });
  }
};

// ==================================================================================
// AUTHENTICATION CONTEXT INTERFACE (ENHANCED)
// ==================================================================================

/**
 * Enhanced authentication context interface with onboarding management capabilities.
 * Defines the complete contract for authentication and onboarding state management.
 */
interface AuthContextType {
  /** The currently logged-in user's profile, or null if not authenticated */
  user: UserProfile | null;

  /** Boolean indicating if an authentication-related operation is currently in progress */
  isLoading: boolean;

  /** The Auth0 SDK instance, allowing direct interaction (e.g., for login/signup UI) */
  auth0: Auth0;

  /**
   * Initiates and manages the user session after successful Auth0 login.
   * Enhanced with onboarding status initialization and validation.
   *
   * @param {Credentials} credentials - Auth0 authentication credentials
   * @returns {Promise<UserProfile | null>} A Promise that resolves to the fully established UserProfile
   */
  establishSession: (credentials: Credentials) => Promise<UserProfile | null>;

  /**
   * Simplified session initialization for existing Auth0 users.
   * Enhanced with onboarding status loading and validation.
   *
   * @param {Auth0User} auth0User - Auth0 user object obtained from authentication
   * @returns {Promise<UserProfile | null>} A Promise that resolves to the UserProfile or null if initialization fails
   */
  initializeSession: (auth0User: Auth0User) => Promise<UserProfile | null>;

  /**
   * Handles user logout with comprehensive state cleanup.
   *
   * @returns {Promise<void>} A Promise that resolves when the logout process is complete
   */
  logout: () => Promise<void>;

  /**
   * Updates the user's onboarding status in the local React state.
   * This function does NOT synchronize with the backend directly.
   * Backend synchronization is handled by `updateOnboardingStep`.
   *
   * @param {OnboardingStatus} status - The new onboarding status to set
   * @returns {void}
   */
  updateOnboardingStatus: (status: OnboardingStatus) => void;

  /**
   * Validates if the current user has completed required onboarding steps.
   * Used for priority-based navigation routing.
   *
   * @returns {boolean} True if onboarding is complete, false otherwise
   */
  isOnboardingComplete: () => boolean;

  /**
   * Updates a specific onboarding step and triggers progress tracking,
   * including synchronization with the backend.
   * Provides granular control over individual onboarding milestones.
   *
   * @param {keyof OnboardingStatus} step - The specific step to update
   * @param {boolean} completed - Whether the step is completed
   * @returns {Promise<boolean>} Promise resolving to success status
   */
  updateOnboardingStep: (step: keyof OnboardingStatus, completed: boolean) => Promise<boolean>;
}

// ==================================================================================
// AUTHENTICATION CONTEXT CREATION
// ==================================================================================

/**
 * Creates the enhanced React Context object with onboarding management capabilities.
 * Consumers of this context will receive the complete AuthContextType interface.
 */
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ==================================================================================
// ENHANCED AUTHENTICATION PROVIDER COMPONENT
// ==================================================================================

/**
 * Enhanced `AuthProvider` component with comprehensive onboarding management.
 *
 * This component serves as the central hub for both authentication and onboarding
 * state management. It maintains user authentication state, orchestrates the entire
 * authentication flow, manages admin onboarding progress, and provides priority-based
 * routing capabilities.
 *
 * Key Enhancements:
 * - Onboarding status tracking and validation
 * - Priority-based role routing
 * - NASA-grade progress telemetry
 * - Comprehensive error handling and recovery
 * - Multi-step onboarding flow management
 *
 * @param {object} props - The component's props
 * @param {ReactNode} props.children - Child components that will have access to the authentication context
 * @returns {JSX.Element} The enhanced AuthContext.Provider wrapping the children
 */
export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  // Core authentication state
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Apollo Client instance for GraphQL operations
  const apolloClient = useApolloClient();

  // Memoized Auth0 SDK instance
  const auth0 = useMemo(() => {
    nasaLog('DEBUG', 'AUTH_PROVIDER', 'Initializing Auth0 SDK instance', {
      configDomain: auth0Config.domain,
      timestamp: new Date().toISOString(),
    });
    return new Auth0(auth0Config);
  }, []);

  // ================================================================================
  // ONBOARDING MANAGEMENT FUNCTIONS (NEW)
  // ================================================================================

  /**
   * Updates the user's onboarding status in the local React state.
   * This function does NOT synchronize with the backend directly.
   * Backend synchronization is handled by `updateOnboardingStep`.
   *
   * @param {OnboardingStatus} status - The new complete onboarding status
   * @returns {void}
   */
  const updateOnboardingStatus = (status: OnboardingStatus): void => {
    nasaLog('INFO', 'ONBOARDING_UPDATE_LOCAL', 'Updating local onboarding status', {
      userId: user?._id,
      auth0_id: user?.auth0_id,
      newStatus: status,
      previousStatus: user?.onboardingStatus,
      operationId: `onboard_update_local_${Date.now()}`,
    });

    setUser(prev => {
      if (!prev) {
        nasaLog('WARN', 'ONBOARDING_UPDATE_LOCAL', 'Attempted to update local onboarding status for null user', {
          action: 'No state change',
        });
        return null;
      }
      return {
        ...prev,
        onboardingStatus: status,
        updatedAt: new Date().toISOString(), // Update timestamp for local state consistency
      };
    });

    nasaLog('DEBUG', 'ONBOARDING_UPDATE_LOCAL', 'Local onboarding status update initiated', {
      userId: user?._id,
      updatedStatus: status,
    });
  };

  /**
   * Validates if the current user has completed all required onboarding steps.
   * Used for priority-based navigation routing and access control.
   *
   * @returns {boolean} True if onboarding is complete, false otherwise
   */
  const isOnboardingComplete = (): boolean => {
    if (!user?.onboardingStatus) {
      nasaLog('DEBUG', 'ONBOARDING_CHECK', 'No onboarding status found for user', {
        userId: user?._id,
        hasUser: !!user,
        action: 'Returning false for onboarding completion',
      });
      return false;
    }

    const isComplete = validateOnboardingCompletion(user.onboardingStatus);

    nasaLog('DEBUG', 'ONBOARDING_CHECK', 'Onboarding completion status checked', {
      userId: user._id,
      isComplete,
      currentStatus: user.onboardingStatus,
    });

    return isComplete;
  };

  /**
   * Updates a specific onboarding step with granular control and progress tracking,
   * including synchronization with the backend.
   * Provides atomic updates for individual onboarding milestones.
   *
   * @param {keyof OnboardingStatus} step - The specific step to update
   * @param {boolean} completed - Whether the step is completed
   * @returns {Promise<boolean>} Promise resolving to success status
   */
  const updateOnboardingStep = async (step: keyof OnboardingStatus, completed: boolean): Promise<boolean> => {
    nasaLog('INFO', 'ONBOARDING_STEP', 'Updating individual onboarding step', {
      userId: user?._id,
      step,
      completed,
      previousValue: user?.onboardingStatus?.[step],
      operationId: `step_update_${Date.now()}`,
    });

    if (!user?.onboardingStatus || !user?.auth0_id) {
      nasaLog('ERROR', 'ONBOARDING_STEP', 'Cannot update step: No authenticated user or onboarding status exists', {
        userId: user?._id,
        step,
        errorCode: 'NO_AUTH_OR_ONBOARDING_STATUS',
      });
      return false;
    }

    try {
      // Create updated onboarding status with the specific step change
      const updatedStatus: OnboardingStatus = {
        ...user.onboardingStatus,
        [step]: completed,
      };

      // Backend synchronization
      const backendUpdateSuccess = await updateUserOnboardingStatus(user.auth0_id, updatedStatus, apolloClient);

      if (!backendUpdateSuccess) {
        nasaLog('ERROR', 'ONBOARDING_STEP', 'Backend onboarding step update failed', {
          userId: user._id,
          auth0_id: user.auth0_id,
          step,
          completed,
          attemptedStatus: updatedStatus,
          errorCode: 'BACKEND_STEP_UPDATE_FAILED',
        });
        return false;
      }

      // Update local state after successful backend sync
      updateOnboardingStatus(updatedStatus); // Call the local state setter

      // Log specific step completion for telemetry
      logOnboardingProgress(user._id, step.toString(), updatedStatus);

      nasaLog('INFO', 'ONBOARDING_STEP', 'Onboarding step successfully updated and synchronized', {
        userId: user._id,
        step,
        completed,
        newStatus: updatedStatus,
        isFullyComplete: validateOnboardingCompletion(updatedStatus),
      });

      return true;

    } catch (error: any) {
      nasaLog('ERROR', 'ONBOARDING_STEP', 'Error updating onboarding step', {
        userId: user?._id,
        step,
        completed,
        errorMessage: error.message,
        stackTrace: error.stack,
        errorCode: 'STEP_UPDATE_CRITICAL_ERROR',
      });
      return false;
    }
  };

  // ================================================================================
  // ENHANCED SESSION MANAGEMENT FUNCTIONS
  // ================================================================================

  /**
   * Enhanced session initialization with onboarding status loading and validation.
   * Focuses on loading user data from the backend and setting up the context state
   * with comprehensive onboarding management.
   *
   * @param {Auth0User} auth0User - Auth0 user object obtained from authentication
   * @returns {Promise<UserProfile | null>} Promise resolving to UserProfile or null if initialization fails
   */
  const initializeSession = async (auth0User: Auth0User): Promise<UserProfile | null> => {
    nasaLog('INFO', 'AUTH_CONTEXT', 'Enhanced session initialization process initiated', {
      auth0_id: auth0User.sub,
      email: auth0User.email || 'N/A',
      sessionType: 'INITIALIZE',
      operationId: `init_session_${Date.now()}`,
    });

    setIsLoading(true);

    try {
      // Critical validation of Auth0 user data
      if (!auth0User || !auth0User.sub || !auth0User.email) {
        nasaLog('ALERT', 'AUTH_CONTEXT', 'Critical Auth0 user info missing during initialization', {
          auth0User,
          errorCode: 'AUTH0_DATA_INCOMPLETE',
        });
        throw new Error('Auth0 user data (sub or email) is incomplete, unable to initialize session.');
      }

      // Load user profile from backend database (includes onboarding status)
      nasaLog('DEBUG', 'AUTH_CONTEXT', 'Fetching user profile with onboarding status from backend', {
        auth0_id: auth0User.sub,
        operation: 'getUserFromDB',
      });

      const userProfile = await getUserFromDB(auth0User.sub, apolloClient);

      // Enhanced logging for user profile data including onboarding status
      nasaLog('DEBUG', 'AUTH_CONTEXT', 'User profile retrieved from database', {
        userId: userProfile?._id,
        school_ids: userProfile?.school_ids,
        school_ids_count: userProfile?.school_ids?.length || 0,
        schools_count: userProfile?.schools?.length || 0,
        onboardingStatus: userProfile?.onboardingStatus,
        hasOnboardingStatus: !!userProfile?.onboardingStatus,
      });

      if (!userProfile) {
        nasaLog('WARN', 'AUTH_CONTEXT', 'User not found in backend database during initialization', {
          auth0_id: auth0User.sub,
          action: 'Returning null - user may need to complete full authentication flow',
          requiresFullAuth: true,
        });
        return null;
      }

      // Validate onboarding status and log findings
      const onboardingComplete = userProfile.onboardingStatus ?
        validateOnboardingCompletion(userProfile.onboardingStatus) : false;

      // Set user in React context
      setUser(userProfile);

      nasaLog('NOTICE', 'AUTH_CONTEXT', 'User session successfully initialized with onboarding data', {
        userId: userProfile._id,
        auth0_id: userProfile.auth0_id,
        email: userProfile.email,
        roles: userProfile.roles,
        schoolsCount: userProfile.schools?.length || 0,
        school_ids_count: userProfile.school_ids?.length || 0,
        onboardingComplete,
        onboardingStatus: userProfile.onboardingStatus,
      });

      return userProfile;

    } catch (error: any) {
      nasaLog('ERROR', 'AUTH_CONTEXT', 'Enhanced session initialization failed', {
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        auth0_id: auth0User.sub,
        action: 'Resetting user state and returning null',
        errorCode: 'SESSION_INIT_FAILED',
      });

      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
      nasaLog('DEBUG', 'AUTH_CONTEXT', 'Enhanced session initialization flow completed');
    }
  };

  /**
   * Enhanced session establishment with comprehensive onboarding initialization.
   * Orchestrates the complete authentication and onboarding setup process.
   *
   * @param {Credentials} credentials - Authentication credentials from Auth0
   * @returns {Promise<UserProfile | null>} Complete UserProfile with onboarding status or null on failure
   */
  const establishSession = async (credentials: Credentials): Promise<UserProfile | null> => {
    nasaLog('INFO', 'AUTH_FLOW', 'Enhanced session establishment process initiated', {
      accessTokenLength: credentials.accessToken?.length || 0,
      idTokenLength: credentials.idToken?.length || 0,
      sessionType: 'ESTABLISH',
      operationId: `establish_session_${Date.now()}`,
    });

    setIsLoading(true);

    try {
      // Steps 1 & 2: Get Auth0 user profile
      nasaLog('DEBUG', 'AUTH_FLOW', 'Fetching Auth0 user info using access token');
      const auth0User: Auth0User | null = await auth0.auth.userInfo({ token: credentials.accessToken });

      if (!auth0User || !auth0User.sub || !auth0User.email) {
        nasaLog('ALERT', 'AUTH_FLOW', 'Critical Auth0 user info missing during establishment', {
          auth0User,
          errorCode: 'AUTH0_USER_INCOMPLETE',
        });
        throw new Error('Auth0 user data (sub or email) is incomplete, unable to establish session.');
      }

      nasaLog('INFO', 'AUTH_FLOW', 'Auth0 user profile successfully retrieved', {
        auth0_id: auth0User.sub,
        email: auth0User.email,
        name: auth0User.name || 'N/A',
      });

      // Steps 3 & 4: Auth0 Management API and RBAC roles
      let managementToken = '';
      let auth0Roles: string[] = [];

      try {
        managementToken = await fetchManagementToken();
        if (managementToken) {
          auth0Roles = await fetchUserRoles(managementToken, auth0User.sub);
        }
      } catch (err: any) {
        nasaLog('WARN', 'AUTH_FLOW', 'Auth0 RBAC processing failed, continuing without roles', {
          errorMessage: err.message,
          errorCode: 'AUTH0_RBAC_FAILED',
        });
      }

      // Step 9: Configure Apollo Client authorization
      if (credentials.accessToken) {
        nasaLog('DEBUG', 'AUTH_FLOW', 'Updating Apollo Client with access token');
        updateApolloClientToken(credentials.accessToken);
        nasaLog('INFO', 'AUTH_FLOW', 'Apollo Client successfully configured with access token');
      } else {
        nasaLog('WARN', 'AUTH_FLOW', 'Access token unavailable, Apollo Client will be unauthenticated');
      }

      // Step 5: Check if user exists in backend database
      nasaLog('INFO', 'AUTH_FLOW', 'Querying backend database for user existence', { auth0_id: auth0User.sub });
      let appUser: UserProfile | null = await getUserFromDB(auth0User.sub, apolloClient);
      const isNewUser = !appUser;

      nasaLog('INFO', 'AUTH_FLOW', isNewUser ? 'New user detected - initiating creation process' : 'Existing user found', {
        auth0_id: auth0User.sub,
        backendUserId: appUser?._id || 'N/A',
        isNewUser,
      });

      // Step 6: Create user in DB if they don't exist
      if (isNewUser) {
        appUser = await createUserInDB(auth0User, apolloClient);
        if (!appUser) {
          nasaLog('CRIT', 'AUTH_FLOW', 'Critical failure: Unable to create user in backend database', {
            auth0_id: auth0User.sub,
            errorCode: 'USER_CREATION_FAILED',
          });
          throw new Error('Failed to create user in backend database. Authentication cannot complete.');
        }
        nasaLog('INFO', 'AUTH_FLOW', 'New user successfully provisioned in backend database', {
          newBackendUserId: appUser._id,
          email: appUser.email,
        });
      }

      // Step 7: Determine application-level roles
      nasaLog('DEBUG', 'AUTH_FLOW', 'Calculating application-specific roles', {
        auth0_id: auth0User.sub,
        existingSchoolsCount: appUser?.school_ids?.length || 0,
      });
      const appRoles: UserRole[] = await determineAppRoles(appUser);
      nasaLog('INFO', 'AUTH_FLOW', 'Application-level roles determined', { appRoles });

      // Step 8: Merge and update all roles
      const allRolesSet = new Set([...appRoles, ...auth0Roles, ...(appUser?.roles || [])]);
      const allRoles = Array.from(allRolesSet) as UserRole[];

      nasaLog('DEBUG', 'AUTH_FLOW', 'Consolidating roles and updating backend', {
        auth0_id: auth0User.sub,
        auth0RolesFromIdP: auth0Roles,
        appRolesFromLogic: appRoles,
        existingBackendRoles: appUser?.roles || [],
        finalRolesToUpdate: allRoles,
      });

      await updateUserRolesInDB(auth0User.sub, allRoles, apolloClient);
      nasaLog('INFO', 'AUTH_FLOW', 'User roles successfully synchronized with backend', { syncedRoles: allRoles });

      // Enhanced Step 10: Assemble final user profile with onboarding status
      nasaLog('DEBUG', 'AUTH_FLOW', 'Constructing final UserProfile with onboarding status');

      // Initialize onboarding status for new users or ensure existing status is valid
      const onboardingStatus: OnboardingStatus = appUser?.onboardingStatus || {
        createGrades: false,
        uploadLearners: false,
        sendInvites: false,
        completed: false, // Ensure 'completed' is also initialized
      };

      const finalUser: UserProfile = {
        _id: appUser?._id || 'unknown_id',
        auth0_id: auth0User.sub,
        email: appUser?.email || auth0User.email || '',
        name: appUser?.name || auth0User.name || 'Unnamed User',
        roles: allRoles,
        schools: appUser?.schools || [],
        school_ids: appUser?.school_ids || [],
        onboardingStatus, // Enhanced with onboarding status
        createdAt: appUser?.createdAt || new Date().toISOString(),
        updatedAt: appUser?.updatedAt || new Date().toISOString(),
      };

      // Validate onboarding completion for routing purposes
      const onboardingComplete = validateOnboardingCompletion(onboardingStatus);

      nasaLog('INFO', 'AUTH_FLOW', 'Final UserProfile ready with onboarding data', {
        userId: finalUser._id,
        email: finalUser.email,
        roles: finalUser.roles,
        schoolsCount: finalUser.schools?.length || 0,
        school_ids_count: finalUser.school_ids?.length || 0,
        onboardingStatus: finalUser.onboardingStatus,
        onboardingComplete,
      });

      // Set user in React context
      setUser(finalUser);

      nasaLog('NOTICE', 'AUTH_FLOW', 'Enhanced user session successfully established with onboarding management', {
        userId: finalUser._id,
        auth0_id: finalUser.auth0_id,
        isNewUser,
        currentRoles: finalUser.roles,
        school_ids_count: finalUser.school_ids?.length || 0,
        onboardingComplete,
        requiresOnboarding: !onboardingComplete && finalUser.roles.includes('admin'),
      });

      return finalUser;

    } catch (error: any) {
      nasaLog('ERROR', 'AUTH_FLOW', 'Enhanced session establishment failed at critical step', {
        errorMessage: error.message,
        errorName: error.name,
        stackTrace: error.stack,
        action: 'Resetting user state and clearing Apollo Client token',
        errorCode: 'SESSION_ESTABLISH_FAILED',
      });

      setUser(null);
      updateApolloClientToken(null);
      return null;
    } finally {
      setIsLoading(false);
      nasaLog('DEBUG', 'AUTH_FLOW', 'Enhanced session establishment flow completed');
    }
  };

  /**
   * Enhanced logout function with comprehensive state cleanup.
   * Ensures complete logout from Auth0 and application state reset.
   */
  const logout = async (): Promise<void> => {
    nasaLog('INFO', 'AUTH_FLOW', 'Enhanced logout process initiated', {
      userId: user?._id,
      auth0_id: user?.auth0_id,
      hasOnboardingStatus: !!user?.onboardingStatus,
    });

    try {
      // Clear Auth0 web session
      await auth0.webAuth.clearSession();
      nasaLog('DEBUG', 'AUTH_FLOW', 'Auth0 web session cleared successfully');

      // Clear Apollo Client Authorization header
      nasaLog('DEBUG', 'AUTH_FLOW', 'Clearing Apollo Client Authorization token');
      updateApolloClientToken(null);

      // Reset local user state (includes onboarding status)
      setUser(null);

      nasaLog('NOTICE', 'AUTH_FLOW', 'Enhanced user logout completed successfully', {
        stateReset: true,
        apolloClientCleared: true,
        auth0SessionCleared: true,
      });
    } catch (err: any) {
      nasaLog('ERROR', 'AUTH_FLOW', 'Logout failed during Auth0 session clear', {
        errorMessage: err.message,
        errorName: err.name,
        stackTrace: err.stack,
        action: 'Attempting local state reset despite error',
        errorCode: 'LOGOUT_FAILED',
      });

      // Attempt local state reset even on Auth0 failure
      setUser(null);
      updateApolloClientToken(null);

      nasaLog('WARN', 'AUTH_FLOW', 'Local state reset completed despite logout error');
    }
  };

  // ================================================================================
  // ENHANCED CONTEXT PROVIDER RENDER
  // ================================================================================

  const contextValue = useMemo(
    () => ({
      user,
      isLoading,
      auth0,
      establishSession,
      initializeSession,
      logout,
      updateOnboardingStatus, // Now a synchronous local state setter
      isOnboardingComplete,
      updateOnboardingStep, // Handles backend sync and then calls updateOnboardingStatus
    }),
    [user, isLoading, auth0, establishSession, initializeSession, logout, updateOnboardingStatus, isOnboardingComplete, updateOnboardingStep]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to consume the AuthContext.
 * Provides a convenient way for components to access authentication and onboarding state and functions.
 * @returns {AuthContextType} The authentication context
 * @throws {Error} If used outside of an AuthProvider
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    nasaLog('CRIT', 'USE_AUTH_HOOK', 'useAuth must be used within an AuthProvider', {
      errorCode: 'CONTEXT_MISUSE',
      action: 'Throwing error to prevent application malfunction',
    });
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

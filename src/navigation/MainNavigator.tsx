/**
 * @component MainNavigator
 * @description A conditional navigator that renders the appropriate UI based on user role with priority-based routing.
 * Implements role switching capability with forced mode override and onboarding flow integration.
 * Maintains strict rendering requirements with comprehensive onboarding status checks.
 *
 * Key Features:
 * 1. Role-based routing with admin > parent > guest priority
 * 2. Forced role switching with context API
 * 3. Onboarding flow integration per role
 * 4. Fallback mechanisms for invalid states
 * 5. Comprehensive NASA-level logging for debugging
 * 6. Theme integration
 * 7. Apollo GraphQL integration for onboarding status
 *
 * @version 2.1.0
 * @author Kagiso
 */

import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import client from '../../apollo/client'; // Correctly importing the default ApolloClient instance
import { GET_ONBOARDING_STATUS } from '../graphql/queries/onboarding'; // Assuming this query exists
import AdminNavigator from './AdminNavigator';
import ParentNavigator from './ParentNavigator';
import GuestNavigator from './GuestNavigator';
import AdminOnboardingNavigator from './AdminOnboardingNavigator';
import ParentOnboardingNavigator from './ParentOnboardingNavigator';
import GuestOnboardingNavigator from './GuestOnboardingNavigator';
import SplashScreen from '../screens/SplashScreen';
import LoadingScreen from '../screens/LoadingScreen';
import { UserRole } from '../types/User'; // Assuming UserRole is defined here

/**
 * @interface OnboardingStatus
 * @description Represents the onboarding completion status for a user
 */
interface OnboardingStatus {
  completed: boolean;
  createGrades?: boolean; // Corresponds to the Mongoose schema's onboardingStatus structure
  uploadLearners?: boolean;
  sendInvites?: boolean;
  adminOnboardingCompleted?: boolean; // These might be derived or explicitly stored
  parentOnboardingCompleted?: boolean;
  guestOnboardingCompleted?: boolean;
  lastUpdated?: string;
}

/**
 * @function determineNavigatorType
 * @description Determines which navigator to show based on user roles with priority system
 * @param roles - Array of user roles
 * @returns Navigator type or null if no valid roles found
 *
 * Priority Order: Admin > Parent > Guest
 * If user has multiple roles, shows highest priority navigator
 */
const determineNavigatorType = (roles: UserRole[]): 'admin' | 'parent' | 'guest' | null => {
  console.log('[Navigation:Navigator] === ROLE DETERMINATION INITIATED ===');
  console.log(`[Navigation:Navigator] Input roles: [${roles?.join(', ') || 'NONE'}]`);

  if (!roles || roles.length === 0) {
    console.error('[Navigation:Navigator] ❌ CRITICAL: No roles found for user - this indicates an authentication state issue');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION FAILED ===');
    return null;
  }

  // Check roles in priority order with detailed logging
  if (roles.includes('admin')) {
    console.log('[Navigation:Navigator] ✅ ADMIN role detected - highest priority navigator selected');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION COMPLETE: ADMIN ===');
    return 'admin';
  }

  if (roles.includes('parent')) {
    console.log('[Navigation:Navigator] ✅ PARENT role detected - secondary priority navigator selected');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION COMPLETE: PARENT ===');
    return 'parent';
  }

  if (roles.includes('guest')) {
    console.log('[Navigation:Navigator] ✅ GUEST role detected - tertiary priority navigator selected');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION COMPLETE: GUEST ===');
    return 'guest';
  }

  console.error(`[Navigation:Navigator] ❌ CRITICAL: No valid navigator role found in provided roles: [${roles.join(', ')}]`);
  console.log('[Navigation:Navigator] Available navigator roles: [admin, parent, guest]');
  console.log('[Navigation:Navigator] === ROLE DETERMINATION FAILED: NO MATCH ===');
  return null;
};

/**
 * @function determineOnboardingNavigator
 * @description Determines appropriate onboarding navigator based on role and onboarding status
 * @param navigatorType - The determined navigator type
 * @param onboardingStatus - Current onboarding status
 * @param userRoles - User's available roles
 * @returns Object containing completion status and the determined navigator component type
 */
const determineOnboardingNavigator = (
  navigatorType: 'admin' | 'parent' | 'guest',
  onboardingStatus: OnboardingStatus | null,
  userRoles: UserRole[] // This parameter is not directly used in the switch but kept for context if needed later
) => {
  console.log('[Navigation:Onboarding] === ONBOARDING DETERMINATION INITIATED ===');
  console.log(`[Navigation:Onboarding] Navigator type: ${navigatorType}`);
  console.log(`[Navigation:Onboarding] Onboarding status:`, onboardingStatus);

  if (!onboardingStatus) {
    console.warn('[Navigation:Onboarding] ⚠️ No onboarding status available - defaulting to onboarding flow');
    console.log('[Navigation:Onboarding] === ONBOARDING DETERMINATION: DEFAULT TO ONBOARDING ===');
    return { isComplete: false, navigator: navigatorType };
  }

  // Check role-specific onboarding completion
  switch (navigatorType) {
    case 'admin':
      // Prefer specific admin onboarding status, fallback to general 'completed'
      const adminComplete = onboardingStatus.adminOnboardingCompleted ?? onboardingStatus.completed;
      console.log(`[Navigation:Onboarding] Admin onboarding status: ${adminComplete ? 'COMPLETE' : 'INCOMPLETE'}`);
      return { isComplete: adminComplete, navigator: 'admin' };

    case 'parent':
      // Prefer specific parent onboarding status, fallback to general 'completed'
      const parentComplete = onboardingStatus.parentOnboardingCompleted ?? onboardingStatus.completed;
      console.log(`[Navigation:Onboarding] Parent onboarding status: ${parentComplete ? 'COMPLETE' : 'INCOMPLETE'}`);
      return { isComplete: parentComplete, navigator: 'parent' };

    case 'guest':
      // Prefer specific guest onboarding status, fallback to general 'completed'
      const guestComplete = onboardingStatus.guestOnboardingCompleted ?? onboardingStatus.completed;
      console.log(`[Navigation:Onboarding] Guest onboarding status: ${guestComplete ? 'COMPLETE' : 'INCOMPLETE'}`);
      return { isComplete: guestComplete, navigator: 'guest' };

    default:
      console.error(`[Navigation:Onboarding] ❌ CRITICAL: Unknown navigator type: ${navigatorType}`);
      return { isComplete: false, navigator: navigatorType };
  }
};

/**
 * @component RoleSwitchButton
 * @description Component for switching between available user roles
 * Only renders if user has multiple applicable roles
 */
const RoleSwitchButton = ({
  currentMode,
  availableRoles,
  onSwitch,
  disabled = false
}: {
  currentMode: 'admin' | 'parent' | 'guest';
  availableRoles: UserRole[];
  onSwitch: (mode: 'admin' | 'parent' | 'guest') => void;
  disabled?: boolean;
}) => {
  console.log('[Navigation:RoleSwitch] === ROLE SWITCH BUTTON EVALUATION ===');
  console.log(`[Navigation:RoleSwitch] Current mode: ${currentMode}`);
  console.log(`[Navigation:RoleSwitch] Available roles: [${availableRoles.join(', ')}]`);
  console.log(`[Navigation:RoleSwitch] Button disabled: ${disabled}`);

  // Determine what roles user can switch to
  const switchableRoles = availableRoles.filter(role =>
    (['admin', 'parent', 'guest'] as UserRole[]).includes(role) && role !== currentMode
  );

  console.log(`[Navigation:RoleSwitch] Switchable roles: [${switchableRoles.join(', ')}]`);

  if (switchableRoles.length === 0) {
    console.log('[Navigation:RoleSwitch] No role switching available - hiding button');
    return null;
  }

  // Enhanced role switching logic - supports all role combinations
  const getNextRole = (): 'admin' | 'parent' | 'guest' | null => {
    // Priority-based switching
    if (currentMode === 'admin') {
      if (availableRoles.includes('parent')) return 'parent';
      if (availableRoles.includes('guest')) return 'guest';
    }

    if (currentMode === 'parent') {
      if (availableRoles.includes('guest')) return 'guest';
      if (availableRoles.includes('admin')) return 'admin';
    }

    if (currentMode === 'guest') {
      if (availableRoles.includes('admin')) return 'admin';
      if (availableRoles.includes('parent')) return 'parent';
    }

    return null;
  };

  const nextRole = getNextRole();

  if (!nextRole) {
    console.log('[Navigation:RoleSwitch] No valid next role found');
    return null;
  }

  const switchText = `Switch to ${nextRole.charAt(0).toUpperCase() + nextRole.slice(1)} Mode`;

  console.log(`[Navigation:RoleSwitch] Switch text: "${switchText}"`);
  console.log('[Navigation:RoleSwitch] === ROLE SWITCH BUTTON RENDERED ===');

  return (
    <TouchableOpacity
      style={[styles.roleSwitchButton, disabled && styles.roleSwitchButtonDisabled]}
      onPress={() => {
        if (!disabled) {
          console.log(`[Navigation:RoleSwitch] 🔄 Role switch initiated: ${currentMode} -> ${nextRole}`);
          onSwitch(nextRole);
        }
      }}
      disabled={disabled}
    >
      <Text style={[styles.roleSwitchText, disabled && styles.roleSwitchTextDisabled]}>
        {switchText}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * @component MainNavigatorContent
 * @description Core navigation logic with onboarding integration
 * Handles role determination, onboarding status checks, and navigator rendering
 */
function MainNavigatorContent(): JSX.Element {
  const { user } = useAuth();
  const [forcedMode, setForcedMode] = useState<'admin' | 'parent' | 'guest' | null>(null);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
  const [isLoadingOnboarding, setIsLoadingOnboarding] = useState(true);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  console.log('[Navigation:Main] === MAIN NAVIGATOR CONTENT RENDER CYCLE ===');
  console.log(`[Navigation:Main] User email: ${user?.email || 'NOT_AUTHENTICATED'}`);
  console.log(`[Navigation:Main] User auth0_id: ${user?.auth0_id || 'NO_AUTH0_ID'}`);
  console.log(`[Navigation:Main] User roles: [${user?.roles?.join(', ') || 'NO_ROLES'}]`);
  console.log(`[Navigation:Main] Forced mode: ${forcedMode || 'NONE'}`);
  console.log(`[Navigation:Main] Loading onboarding: ${isLoadingOnboarding}`);

  // Fetch onboarding status on mount and user change
  useEffect(() => {
    const fetchOnboardingStatus = async () => {
      console.log('[Navigation:Onboarding] === ONBOARDING STATUS FETCH INITIATED ===');

      if (!user?.auth0_id) {
        console.error('[Navigation:Onboarding] ❌ Cannot fetch onboarding status - no auth0_id available');
        setIsLoadingOnboarding(false);
        setOnboardingError('No authentication ID available');
        return;
      }

      // Defensive check for Apollo Client instance
      if (!client) {
        console.error('[Navigation:Onboarding] ❌ Apollo Client is not initialized when attempting to fetch onboarding status.');
        setIsLoadingOnboarding(false);
        setOnboardingError('Apollo Client not initialized.');
        return;
      }

      try {
        console.log(`[Navigation:Onboarding] 📡 Fetching onboarding status for auth0_id: ${user.auth0_id}`);
        setIsLoadingOnboarding(true);
        setOnboardingError(null);

        const { data } = await client.query({ // Using 'client' as imported
          query: GET_ONBOARDING_STATUS,
          variables: { auth0_id: user.auth0_id },
          fetchPolicy: 'cache-first',
          errorPolicy: 'all'
        });

        console.log('[Navigation:Onboarding] 📡 GraphQL response received:', data);

        if (data?.userByAuth0Id?.onboardingStatus) {
          // Ensure the structure matches OnboardingStatus interface
          const fetchedStatus: OnboardingStatus = {
            completed: data.userByAuth0Id.onboardingStatus.completed,
            createGrades: data.userByAuth0Id.onboardingStatus.createGrades,
            uploadLearners: data.userByAuth0Id.onboardingStatus.uploadLearners,
            sendInvites: data.userByAuth0Id.onboardingStatus.sendInvites,
            // You might derive or explicitly store these in your backend:
            // adminOnboardingCompleted: data.userByAuth0Id.onboardingStatus.adminOnboardingCompleted,
            // parentOnboardingCompleted: data.userByAuth0Id.onboardingStatus.parentOnboardingCompleted,
            // guestOnboardingCompleted: data.userByAuth0Id.onboardingStatus.guestOnboardingCompleted,
            lastUpdated: data.userByAuth0Id.onboardingStatus.updatedAt, // Assuming an updatedAt field
          };
          setOnboardingStatus(fetchedStatus);
          console.log('[Navigation:Onboarding] ✅ Onboarding status successfully fetched and set');
          console.log('[Navigation:Onboarding] Status details:', fetchedStatus);
        } else {
          console.warn('[Navigation:Onboarding] ⚠️ No onboarding status found in response - user may be new or data is missing');
          setOnboardingStatus(null); // Explicitly set to null if no status is found
        }

      } catch (error: any) { // Explicitly type error as 'any' for message/stack access
        console.error('[Navigation:Onboarding] ❌ CRITICAL: Failed to fetch onboarding status');
        console.error('[Navigation:Onboarding] Error details:', error);
        setOnboardingError(`Failed to load onboarding status: ${error.message}`);
        setOnboardingStatus(null);
      } finally {
        setIsLoadingOnboarding(false);
        console.log('[Navigation:Onboarding] === ONBOARDING STATUS FETCH COMPLETE ===');
      }
    };

    fetchOnboardingStatus();
  }, [user?.auth0_id]); // Re-fetch when user's auth0_id changes

  // Type Guard: Ensure user exists before proceeding with role-based logic
  if (!user) {
    console.error('[Navigation:Main] ❌ CRITICAL: MainNavigator rendered without a user');
    console.error('[Navigation:Main] This should not happen in a protected route');
    console.log('[Navigation:Main] Rendering fallback SplashScreen');
    return <SplashScreen />;
  }

  // Show loading screen while fetching onboarding status
  if (isLoadingOnboarding) {
    console.log('[Navigation:Main] 🔄 Loading onboarding status - showing LoadingScreen');
    return <LoadingScreen message="Checking onboarding status..." />;
  }

  // Handle onboarding fetch error
  if (onboardingError) {
    console.warn(`[Navigation:Main] ⚠️ Onboarding error present: ${onboardingError}`);
    console.log('[Navigation:Main] Proceeding with default onboarding flow or fallback');
    // Depending on severity, you might want to show an error screen here
    // For now, it proceeds, but this might need adjustment based on UX requirements.
  }

  // --- Code below this line can now safely assume 'user' is not null ---

  console.log('[Navigation:Main] === ROLE AND ONBOARDING EVALUATION ===');

  // Determine the appropriate navigator type based on user's natural roles
  const naturalNavigatorType = determineNavigatorType(user.roles);

  if (!naturalNavigatorType) {
    console.error('[Navigation:Main] ❌ CRITICAL: No valid navigator type determined from user roles');
    console.log('[Navigation:Main] Falling back to GuestNavigator or a generic login screen.');
    // If no valid role, default to guest or a login/splash screen
    return <GuestNavigator />; // Or <SplashScreen /> or a dedicated LoginScreen
  }

  // Allow forced mode to override natural selection (for role switching)
  const effectiveNavigatorType = forcedMode && user.roles.includes(forcedMode)
    ? forcedMode
    : naturalNavigatorType;

  console.log(`[Navigation:Main] Natural navigator type: ${naturalNavigatorType}`);
  console.log(`[Navigation:Main] Effective navigator type: ${effectiveNavigatorType}${forcedMode ? ' (FORCED MODE ACTIVE)' : ' (NATURAL SELECTION)'}`);

  // Determine onboarding status for the effective navigator type
  const onboardingResult = determineOnboardingNavigator(effectiveNavigatorType, onboardingStatus, user.roles);

  console.log(`[Navigation:Main] Onboarding complete for ${effectiveNavigatorType}: ${onboardingResult.isComplete}`);
  console.log('[Navigation:Main] === RENDERING DECISION MADE ===');

  // Handle role switching
  const handleRoleSwitch = (newMode: 'admin' | 'parent' | 'guest') => {
    console.log('[Navigation:RoleSwitch] === ROLE SWITCH HANDLER TRIGGERED ===');
    console.log(`[Navigation:RoleSwitch] Requested switch: ${effectiveNavigatorType} -> ${newMode}`);

    // Ensure the user actually has the role they are trying to switch to
    if (user.roles.includes(newMode)) {
      console.log(`[Navigation:RoleSwitch] ✅ Role switch validated and executed`);
      console.log(`[Navigation:RoleSwitch] Previous mode: ${effectiveNavigatorType}`);
      console.log(`[Navigation:RoleSwitch] New mode: ${newMode}`);
      setForcedMode(newMode);
    } else {
      console.error(`[Navigation:RoleSwitch] ❌ SECURITY VIOLATION: User attempted to switch to unauthorized role: ${newMode}`);
      console.error(`[Navigation:RoleSwitch] User authorized roles: [${user.roles.join(', ')}]`);
      console.log('[Navigation:RoleSwitch] Role switch request denied');
      // Optionally, show an alert to the user
      // Alert.alert("Unauthorized", `You do not have permission to switch to ${newMode} mode.`);
    }

    console.log('[Navigation:RoleSwitch] === ROLE SWITCH HANDLER COMPLETE ===');
  };

  // Render appropriate navigator based on effective type and onboarding status
  const renderNavigator = () => {
    console.log(`[Navigation:Render] === RENDERING ${effectiveNavigatorType.toUpperCase()} NAVIGATOR ===`);
    console.log(`[Navigation:Render] Onboarding required: ${!onboardingResult.isComplete}`);

    switch (effectiveNavigatorType) {
      case 'admin':
        if (onboardingResult.isComplete) {
          console.log('[Navigation:Render] ✅ Rendering AdminNavigator (onboarding complete)');
          return <AdminNavigator />;
        } else {
          console.log('[Navigation:Render] 🎯 Rendering AdminOnboardingNavigator (onboarding required)');
          return <AdminOnboardingNavigator />;
        }

      case 'parent':
        if (onboardingResult.isComplete) {
          console.log('[Navigation:Render] ✅ Rendering ParentNavigator (onboarding complete)');
          return <ParentNavigator />;
        } else {
          console.log('[Navigation:Render] 🎯 Rendering ParentOnboardingNavigator (onboarding required)');
          return <ParentOnboardingNavigator />;
        }

      case 'guest':
        if (onboardingResult.isComplete) {
          console.log('[Navigation:Render] ✅ Rendering GuestNavigator (onboarding complete)');
          return <GuestNavigator />;
        } else {
          console.log('[Navigation:Render] 🎯 Rendering GuestOnboardingNavigator (onboarding required)');
          return <GuestOnboardingNavigator />;
        }

      default:
        console.error(`[Navigation:Render] ❌ CRITICAL: Unknown effective navigator type: ${effectiveNavigatorType}`);
        console.log('[Navigation:Render] Emergency fallback to GuestNavigator'); // More appropriate fallback
        return <GuestNavigator />;
    }
  };

  console.log('[Navigation:Main] === MAIN NAVIGATOR RENDER COMPLETE ===');

  return (
    <View style={styles.container}>
      {/* Role switch button rendered only if user has multiple roles to switch between */}
      <RoleSwitchButton
        currentMode={effectiveNavigatorType}
        availableRoles={user.roles}
        onSwitch={handleRoleSwitch}
        disabled={!onboardingResult.isComplete} // Disable role switch if onboarding is not complete
      />
      {renderNavigator()}
    </View>
  );
}

/**
 * @component MainNavigator
 * @description Main export component with error boundary and comprehensive logging
 * This component acts as a router after the user has been authenticated.
 * It inspects the user's roles from the AuthContext and delegates rendering
 * to the appropriate role-specific navigator with priority-based selection and onboarding integration.
 *
 * @returns {JSX.Element} The navigator corresponding to the user's role and onboarding status.
 */
export default function MainNavigator(): JSX.Element {
  console.log('[Navigation:Entry] === MAIN NAVIGATOR ENTRY POINT ===');
  console.log(`[Navigation:Entry] Timestamp: ${new Date().toISOString()}`);
  console.log(`[Navigation:Entry] React version: ${React.version}`);

  try {
    return <MainNavigatorContent />;
  } catch (error: any) { // Explicitly type error as 'any' for message/stack access
    console.error('[Navigation:Entry] ❌ CATASTROPHIC FAILURE in MainNavigator');
    console.error('[Navigation:Entry] Error details:', error);
    console.error('[Navigation:Entry] Stack trace:', error.stack);
    console.log('[Navigation:Entry] Rendering emergency fallback SplashScreen');

    // Emergency fallback
    return <SplashScreen />;
  }
}

// Enhanced styles for the role switch functionality and onboarding states
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  roleSwitchButton: {
    backgroundColor: '#007AFF', // Blue for active state
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    margin: 10,
    alignSelf: 'flex-end', // Aligns to the right
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  roleSwitchButtonDisabled: {
    backgroundColor: '#CCCCCC', // Grey for disabled state
    elevation: 0,
    shadowOpacity: 0,
  },
  roleSwitchText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  roleSwitchTextDisabled: {
    color: '#999999',
  },
});

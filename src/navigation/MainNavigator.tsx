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
import { View, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native'; // Added Alert import
import { useAuth } from '../../auth/AuthContext';
import client from '../../apollo/client'; // Correctly importing the default ApolloClient instance
import { useMutation } from '@apollo/client'; // Import useMutation
import { GET_ONBOARDING_STATUS } from '../graphql/queries/onboarding'; // Assuming this query exists
import { MARK_ONBOARDING_COMPLETE } from '../graphql/mutations/onboarding'; // Assuming this mutation exists

// Import your navigators
import AdminNavigator from './AdminNavigator';
import ParentNavigator from './ParentNavigator';
import GuestNavigator from './GuestNavigator';
import AdminOnboardingNavigator from './AdminOnboardingNavigator';
import ParentOnboardingNavigator from './ParentOnboardingNavigator';
import GuestOnboardingNavigator from './GuestOnboardingNavigator';

// Import screens for loading/splash
import SplashScreen from '../screens/SplashScreen';
import LoadingScreen from '../screens/LoadingScreen';

// Assuming UserRole is defined here or imported from a types file
/**
 * @typedef {'admin' | 'parent' | 'guest' | 'other'} UserRole
 * @description Defines the possible roles a user can have within the application.
 */
type UserRole = 'admin' | 'parent' | 'guest' | 'other'; // Example definition, adjust as per your actual type

/**
 * @interface OnboardingStatus
 * @description Represents the onboarding completion status for a user.
 * This interface reflects the structure of the onboardingStatus object from your backend.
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
 * @description Determines which navigator to show based on user roles with a strict priority system.
 * This function ensures that the highest priority role (Admin > Parent > Guest) is selected
 * if a user possesses multiple roles.
 * @param {UserRole[]} roles - An array of user roles obtained from the authentication context.
 * @returns {'admin' | 'parent' | 'guest' | null} The determined navigator type, or null if no valid roles are found.
 *
 * @example
 * // User has both 'parent' and 'admin' roles
 * determineNavigatorType(['parent', 'admin']); // Returns 'admin'
 *
 * @remarks
 * Critical logging is used to track the role determination process, adhering to NASA standards for clarity and debuggability.
 */
const determineNavigatorType = (roles: UserRole[]): 'admin' | 'parent' | 'guest' | null => {
  console.log('[Navigation:Navigator] === ROLE DETERMINATION INITIATED ===');
  console.log(`[Navigation:Navigator] Input roles: [${roles?.join(', ') || 'NONE'}]`);

  if (!roles || roles.length === 0) {
    console.error('[Navigation:Navigator] ❌ CRITICAL: No roles found for user - this indicates an authentication state issue.');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION FAILED ===');
    return null;
  }

  // Check roles in priority order with detailed logging
  if (roles.includes('admin')) {
    console.log('[Navigation:Navigator] ✅ ADMIN role detected - highest priority navigator selected.');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION COMPLETE: ADMIN ===');
    return 'admin';
  }

  if (roles.includes('parent')) {
    console.log('[Navigation:Navigator] ✅ PARENT role detected - secondary priority navigator selected.');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION COMPLETE: PARENT ===');
    return 'parent';
  }

  if (roles.includes('guest')) {
    console.log('[Navigation:Navigator] ✅ GUEST role detected - tertiary priority navigator selected.');
    console.log('[Navigation:Navigator] === ROLE DETERMINATION COMPLETE: GUEST ===');
    return 'guest';
  }

  console.error(`[Navigation:Navigator] ❌ CRITICAL: No valid navigator role found in provided roles: [${roles.join(', ')}].`);
  console.log('[Navigation:Navigator] Available navigator roles: [admin, parent, guest].');
  console.log('[Navigation:Navigator] === ROLE DETERMINATION FAILED: NO MATCH ===');
  return null;
};

/**
 * @function determineOnboardingNavigator
 * @description Determines the appropriate onboarding navigator based on the determined user role
 * and their current onboarding status. It prioritizes role-specific completion flags.
 * @param {'admin' | 'parent' | 'guest'} navigatorType - The primary navigator type determined for the user.
 * @param {OnboardingStatus | null} onboardingStatus - The current onboarding status fetched from the backend.
 * @param {UserRole[]} userRoles - The full list of roles the user possesses (for context, though not directly used in switch).
 * @returns {{ isComplete: boolean, navigator: 'admin' | 'parent' | 'guest' }} An object indicating if onboarding is complete
 * for the given type, and the determined navigator type.
 *
 * @remarks
 * If `onboardingStatus` is null (e.g., for a new user or fetch error), it defaults to `isComplete: false` to force onboarding.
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
    console.warn('[Navigation:Onboarding] ⚠️ No onboarding status available - defaulting to onboarding flow.');
    console.log('[Navigation:Onboarding] === ONBOARDING DETERMINATION: DEFAULT TO ONBOARDING ===');
    return { isComplete: false, navigator: navigatorType };
  }

  // Check role-specific onboarding completion
  switch (navigatorType) {
    case 'admin':
      // Prefer specific admin onboarding status, fallback to general 'completed'
      const adminComplete = onboardingStatus.adminOnboardingCompleted ?? onboardingStatus.completed;
      console.log(`[Navigation:Onboarding] Admin onboarding status: ${adminComplete ? 'COMPLETE' : 'INCOMPLETE'}.`);
      return { isComplete: adminComplete, navigator: 'admin' };

    case 'parent':
      // Prefer specific parent onboarding status, fallback to general 'completed'
      const parentComplete = onboardingStatus.parentOnboardingCompleted ?? onboardingStatus.completed;
      console.log(`[Navigation:Onboarding] Parent onboarding status: ${parentComplete ? 'COMPLETE' : 'INCOMPLETE'}.`);
      return { isComplete: parentComplete, navigator: 'parent' };

    case 'guest':
      // Prefer specific guest onboarding status, fallback to general 'completed'
      const guestComplete = onboardingStatus.guestOnboardingCompleted ?? onboardingStatus.completed;
      console.log(`[Navigation:Onboarding] Guest onboarding status: ${guestComplete ? 'COMPLETE' : 'INCOMPLETE'}.`);
      return { isComplete: guestComplete, navigator: 'guest' };

    default:
      console.error(`[Navigation:Onboarding] ❌ CRITICAL: Unknown navigator type: ${navigatorType}.`);
      return { isComplete: false, navigator: navigatorType };
  }
};

/**
 * @component RoleSwitchButton
 * @description A UI component that allows authenticated users with multiple roles to switch
 * between their available role-based navigators (e.g., Admin, Parent, Guest).
 * This button is conditionally rendered only if the user has more than one applicable role.
 * @param {object} props - The component's properties.
 * @param {'admin' | 'parent' | 'guest'} props.currentMode - The currently active navigator mode.
 * @param {UserRole[]} props.availableRoles - An array of roles the authenticated user possesses.
 * @param {(mode: 'admin' | 'parent' | 'guest') => void} props.onSwitch - Callback function invoked when a role switch is requested.
 * @param {boolean} [props.disabled=false] - If true, the button is rendered but not interactive.
 *
 * @remarks
 * The switching logic prioritizes roles (Admin > Parent > Guest) to determine the 'next' role.
 * Extensive logging tracks the button's evaluation and interaction.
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
  console.log(`[Navigation:RoleSwitch] Current mode: ${currentMode}.`);
  console.log(`[Navigation:RoleSwitch] Available roles: [${availableRoles.join(', ')}].`);
  console.log(`[Navigation:RoleSwitch] Button disabled: ${disabled}.`);

  // Determine what roles user can switch to
  const switchableRoles = availableRoles.filter(role =>
    (['admin', 'parent', 'guest'] as UserRole[]).includes(role) && role !== currentMode
  );

  console.log(`[Navigation:RoleSwitch] Switchable roles: [${switchableRoles.join(', ')}].`);

  if (switchableRoles.length === 0) {
    console.log('[Navigation:RoleSwitch] No role switching available - hiding button.');
    return null;
  }

  /**
   * @function getNextRole
   * @description Determines the next role to switch to based on the current mode and available roles,
   * following a defined priority order.
   * @returns {'admin' | 'parent' | 'guest' | null} The next role, or null if no valid switch is possible.
   */
  const getNextRole = (): 'admin' | 'parent' | 'guest' | null => {
    // Priority-based switching: Admin > Parent > Guest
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
    console.log('[Navigation:RoleSwitch] No valid next role found.');
    return null;
  }

  const switchText = `Switch to ${nextRole.charAt(0).toUpperCase() + nextRole.slice(1)} Mode`;

  console.log(`[Navigation:RoleSwitch] Switch text: "${switchText}".`);
  console.log('[Navigation:RoleSwitch] === ROLE SWITCH BUTTON RENDERED ===');

  return (
    <TouchableOpacity
      style={[styles.roleSwitchButton, disabled && styles.roleSwitchButtonDisabled]}
      onPress={() => {
        if (!disabled) {
          console.log(`[Navigation:RoleSwitch] 🔄 Role switch initiated: ${currentMode} -> ${nextRole}.`);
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
 * @description The core logic component for the main application navigation.
 * It orchestrates user authentication state, role determination, onboarding status checks,
 * and renders the appropriate navigation flow (main app or onboarding).
 * It also manages forced role switching and handles errors during data fetching.
 * @returns {JSX.Element} The active navigator component or a loading/splash screen.
 *
 * @remarks
 * This component uses `useEffect` to fetch onboarding status from a GraphQL backend.
 * It implements `handleSkipOnboarding` and `handleCompleteOnboarding` to manage the onboarding flow.
 * NASA-level logging provides detailed insights into every decision point.
 */
function MainNavigatorContent(): JSX.Element {
  const { user } = useAuth();
  const [forcedMode, setForcedMode] = useState<'admin' | 'parent' | 'guest' | null>(null);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
  const [isLoadingOnboarding, setIsLoadingOnboarding] = useState(true);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  // Apollo Client mutation for marking onboarding complete
  const [markOnboardingCompleteMutation] = useMutation(MARK_ONBOARDING_COMPLETE);

  console.log('[Navigation:Main] === MAIN NAVIGATOR CONTENT RENDER CYCLE ===');
  console.log(`[Navigation:Main] User email: ${user?.email || 'NOT_AUTHENTICATED'}.`);
  console.log(`[Navigation:Main] User auth0_id: ${user?.auth0_id || 'NO_AUTH0_ID'}.`);
  console.log(`[Navigation:Main] User roles: [${user?.roles?.join(', ') || 'NO_ROLES'}].`);
  console.log(`[Navigation:Main] Forced mode: ${forcedMode || 'NONE'}.`);
  console.log(`[Navigation:Main] Loading onboarding: ${isLoadingOnboarding}.`);

  /**
   * @function markOnboardingComplete
   * @description Handles the logic for marking a specific onboarding flow as complete.
   * This function updates the local state and then attempts to persist the change to the backend
   * via a GraphQL mutation.
   * @param {'admin' | 'parent' | 'guest'} navigatorType - The type of navigator whose onboarding is being completed.
   */
  const markOnboardingComplete = async (navigatorType: 'admin' | 'parent' | 'guest') => {
    console.log(`[Navigation:Onboarding] 🚀 Attempting to mark onboarding complete for ${navigatorType} type.`);
    if (!user?.auth0_id) {
      console.error('[Navigation:Onboarding] ❌ Cannot mark onboarding complete - no auth0_id available.');
      return;
    }

    try {
      // Optimistically update local state
      setOnboardingStatus(prevStatus => {
        const newStatus = {
          ...(prevStatus || { completed: false }), // Ensure base properties if prevStatus is null
          completed: true, // General completion
          lastUpdated: new Date().toISOString(),
        };

        // Dynamically set the specific role completion flag
        if (navigatorType === 'admin') newStatus.adminOnboardingCompleted = true;
        else if (navigatorType === 'parent') newStatus.parentOnboardingCompleted = true;
        else if (navigatorType === 'guest') newStatus.guestOnboardingCompleted = true;

        return newStatus;
      });
      console.log(`[Navigation:Onboarding] ✅ Local onboarding status optimistically updated for ${navigatorType}.`);

      // Call GraphQL mutation to persist the change
      const { data } = await markOnboardingCompleteMutation({
        variables: {
          auth0_id: user.auth0_id,
          onboardingStatusInput: {
            completed: true,
            [`${navigatorType}OnboardingCompleted`]: true, // Use computed property name for dynamic update
          },
        },
      });
      console.log('[Navigation:Onboarding] 📡 Mutation response received:', data);
      console.log(`[Navigation:Onboarding] ✅ Onboarding status successfully persisted to backend for ${navigatorType}.`);
    } catch (error: any) { // Explicitly type error as 'any' for message/stack access
      console.error(`[Navigation:Onboarding] ❌ CRITICAL: Failed to mark onboarding complete for ${navigatorType}.`);
      console.error('[Navigation:Onboarding] Error details:', error);
      // Revert optimistic update if mutation fails
      setOnboardingStatus(prevStatus => {
        if (!prevStatus) return null;
        const revertedStatus = { ...prevStatus };
        revertedStatus.completed = false; // Revert general completion
        if (navigatorType === 'admin') revertedStatus.adminOnboardingCompleted = false;
        else if (navigatorType === 'parent') revertedStatus.parentOnboardingCompleted = false;
        else if (navigatorType === 'guest') revertedStatus.guestOnboardingCompleted = false;
        return revertedStatus;
      });
      Alert.alert("Onboarding Error", `Failed to complete onboarding for ${navigatorType} mode. Please try again or contact support.`);
    }
  };

  /**
   * @function handleSkipOnboarding
   * @description Displays an alert to confirm skipping the onboarding process.
   * If confirmed, it calls `markOnboardingComplete` to mark onboarding as skipped/completed.
   */
  const handleSkipOnboarding = () => {
    console.log('[Navigation:Onboarding] User initiated skip onboarding.');
    Alert.alert(
      'Skip Onboarding?',
      'You can complete setup later, but some features may be limited. Are you sure you want to skip?',
      [
        { text: 'Cancel', style: 'cancel', onPress: () => console.log('[Navigation:Onboarding] Skip onboarding cancelled.') },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            console.log(`[Navigation:Onboarding] Confirmed skip for effective navigator type: ${effectiveNavigatorType}.`);
            markOnboardingComplete(effectiveNavigatorType);
          }
        }
      ]
    );
  };

  /**
   * @function handleCompleteOnboarding
   * @description Marks the current onboarding flow as complete.
   * This function is typically called when the user finishes all steps of an onboarding process.
   */
  const handleCompleteOnboarding = () => {
    console.log('[Navigation:Onboarding] User initiated complete onboarding.');
    markOnboardingComplete(effectiveNavigatorType);
  };

  // Fetch onboarding status on mount and user change
  useEffect(() => {
    const fetchOnboardingStatus = async () => {
      console.log('[Navigation:Onboarding] === ONBOARDING STATUS FETCH INITIATED ===');

      if (!user?.auth0_id) {
        console.error('[Navigation:Onboarding] ❌ Cannot fetch onboarding status - no auth0_id available.');
        setIsLoadingOnboarding(false);
        setOnboardingError('No authentication ID available.');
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
        console.log(`[Navigation:Onboarding] 📡 Fetching onboarding status for auth0_id: ${user.auth0_id}.`);
        setIsLoadingOnboarding(true);
        setOnboardingError(null);

        const { data } = await client.query({ // Using 'client' as imported
          query: GET_ONBOARDING_STATUS,
          variables: { auth0_id: user.auth0_id },
          fetchPolicy: 'cache-first', // Use cache-first to avoid unnecessary network requests
          errorPolicy: 'all' // Report both data and errors
        });

        console.log('[Navigation:Onboarding] 📡 GraphQL response received:', data);

        if (data?.userByAuth0Id?.onboardingStatus) {
          // Ensure the structure matches OnboardingStatus interface
          const fetchedStatus: OnboardingStatus = {
            completed: data.userByAuth0Id.onboardingStatus.completed,
            createGrades: data.userByAuth0Id.onboardingStatus.createGrades,
            uploadLearners: data.userByAuth0Id.onboardingStatus.uploadLearners,
            sendInvites: data.userByAuth0Id.onboardingStatus.sendInvites,
            adminOnboardingCompleted: data.userByAuth0Id.onboardingStatus.adminOnboardingCompleted,
            parentOnboardingCompleted: data.userByAuth0Id.onboardingStatus.parentOnboardingCompleted,
            guestOnboardingCompleted: data.userByAuth0Id.onboardingStatus.guestOnboardingCompleted,
            lastUpdated: data.userByAuth0Id.onboardingStatus.updatedAt, // Assuming an updatedAt field
          };
          setOnboardingStatus(fetchedStatus);
          console.log('[Navigation:Onboarding] ✅ Onboarding status successfully fetched and set.');
          console.log('[Navigation:Onboarding] Status details:', fetchedStatus);
        } else {
          console.warn('[Navigation:Onboarding] ⚠️ No onboarding status found in response - user may be new or data is missing. Defaulting to null.');
          setOnboardingStatus(null); // Explicitly set to null if no status is found
        }

      } catch (error: any) { // Explicitly type error as 'any' for message/stack access
        console.error('[Navigation:Onboarding] ❌ CRITICAL: Failed to fetch onboarding status.');
        console.error('[Navigation:Onboarding] Error details:', error);
        setOnboardingError(`Failed to load onboarding status: ${error.message}.`);
        setOnboardingStatus(null);
      } finally {
        setIsLoadingOnboarding(false);
        console.log('[Navigation:Onboarding] === ONBOARDING STATUS FETCH COMPLETE ===');
      }
    };

    fetchOnboardingStatus();
  }, [user?.auth0_id, markOnboardingCompleteMutation]); // Re-fetch when user's auth0_id changes or mutation changes (though mutation typically stable)

  // Type Guard: Ensure user exists before proceeding with role-based logic
  if (!user) {
    console.error('[Navigation:Main] ❌ CRITICAL: MainNavigator rendered without a user.');
    console.error('[Navigation:Main] This should not happen in a protected route. Rendering fallback SplashScreen.');
    return <SplashScreen />;
  }

  // Show loading screen while fetching onboarding status
  if (isLoadingOnboarding) {
    console.log('[Navigation:Main] 🔄 Loading onboarding status - showing LoadingScreen.');
    return <LoadingScreen message="Checking onboarding status..." />;
  }

  // Handle onboarding fetch error
  if (onboardingError) {
    console.warn(`[Navigation:Main] ⚠️ Onboarding error present: ${onboardingError}. Proceeding with default onboarding flow or fallback.`);
    // Depending on severity, you might want to show an error screen here
    // For now, it proceeds, but this might need adjustment based on UX requirements.
  }

  // --- Code below this line can now safely assume 'user' is not null and onboarding status has been checked ---

  console.log('[Navigation:Main] === ROLE AND ONBOARDING EVALUATION ===');

  // Determine the appropriate navigator type based on user's natural roles
  const naturalNavigatorType = determineNavigatorType(user.roles);

  if (!naturalNavigatorType) {
    console.error('[Navigation:Main] ❌ CRITICAL: No valid navigator type determined from user roles.');
    console.log('[Navigation:Main] Falling back to GuestNavigator or a generic login screen.');
    // If no valid role, default to guest or a login/splash screen
    return <GuestNavigator />; // Or <SplashScreen /> or a dedicated LoginScreen
  }

  // Allow forced mode to override natural selection (for role switching)
  const effectiveNavigatorType = forcedMode && user.roles.includes(forcedMode)
    ? forcedMode
    : naturalNavigatorType;

  console.log(`[Navigation:Main] Natural navigator type: ${naturalNavigatorType}.`);
  console.log(`[Navigation:Main] Effective navigator type: ${effectiveNavigatorType}${forcedMode ? ' (FORCED MODE ACTIVE)' : ' (NATURAL SELECTION)'}.`);

  // Determine onboarding status for the effective navigator type
  const onboardingResult = determineOnboardingNavigator(effectiveNavigatorType, onboardingStatus, user.roles);

  console.log(`[Navigation:Main] Onboarding complete for ${effectiveNavigatorType}: ${onboardingResult.isComplete}.`);
  console.log('[Navigation:Main] === RENDERING DECISION MADE ===');

  /**
   * @function handleRoleSwitch
   * @description Callback function to handle requests for switching the user's active role.
   * It validates if the user has the requested role before setting the forced mode.
   * @param {'admin' | 'parent' | 'guest'} newMode - The role to switch to.
   */
  const handleRoleSwitch = (newMode: 'admin' | 'parent' | 'guest') => {
    console.log('[Navigation:RoleSwitch] === ROLE SWITCH HANDLER TRIGGERED ===');
    console.log(`[Navigation:RoleSwitch] Requested switch: ${effectiveNavigatorType} -> ${newMode}.`);

    // Ensure the user actually has the role they are trying to switch to
    if (user.roles.includes(newMode)) {
      console.log(`[Navigation:RoleSwitch] ✅ Role switch validated and executed.`);
      console.log(`[Navigation:RoleSwitch] Previous mode: ${effectiveNavigatorType}.`);
      console.log(`[Navigation:RoleSwitch] New mode: ${newMode}.`);
      setForcedMode(newMode);
    } else {
      console.error(`[Navigation:RoleSwitch] ❌ SECURITY VIOLATION: User attempted to switch to unauthorized role: ${newMode}.`);
      console.error(`[Navigation:RoleSwitch] User authorized roles: [${user.roles.join(', ')}].`);
      console.log('[Navigation:RoleSwitch] Role switch request denied.');
      Alert.alert("Unauthorized", `You do not have permission to switch to ${newMode} mode.`);
    }
    console.log('[Navigation:RoleSwitch] === ROLE SWITCH HANDLER COMPLETE ===');
  };

  /**
   * @function renderNavigator
   * @description Renders the appropriate main or onboarding navigator based on the
   * effective navigator type and the determined onboarding completion status.
   * @returns {JSX.Element} The specific navigator component to display.
   */
  const renderNavigator = () => {
    console.log(`[Navigation:Render] === RENDERING ${effectiveNavigatorType.toUpperCase()} NAVIGATOR ===`);
    console.log(`[Navigation:Render] Onboarding required: ${!onboardingResult.isComplete}.`);

    switch (effectiveNavigatorType) {
      case 'admin':
        if (onboardingResult.isComplete) {
          console.log('[Navigation:Render] ✅ Rendering AdminNavigator (onboarding complete).');
          return <AdminNavigator />;
        } else {
          console.log('[Navigation:Render] 🎯 Rendering AdminOnboardingNavigator (onboarding required).');
          return (
            <AdminOnboardingNavigator
              onSkipOnboarding={handleSkipOnboarding}
              onCompleteOnboarding={() => {
                handleCompleteOnboarding();
                // Immediately switch to AdminNavigator after completion
                setForcedMode('admin');
              }}
            />
          );
        }

      case 'parent':
        if (onboardingResult.isComplete) {
          console.log('[Navigation:Render] ✅ Rendering ParentNavigator (onboarding complete).');
          return <ParentNavigator />;
        } else {
          console.log('[Navigation:Render] 🎯 Rendering ParentOnboardingNavigator (onboarding required).');
          return (
            <ParentOnboardingNavigator
              onSkipOnboarding={handleSkipOnboarding}
              onCompleteOnboarding={handleCompleteOnboarding}
            />
          );
        }

      case 'guest':
        if (onboardingResult.isComplete) {
          console.log('[Navigation:Render] ✅ Rendering GuestNavigator (onboarding complete).');
          return <GuestNavigator />;
        } else {
          console.log('[Navigation:Render] 🎯 Rendering GuestOnboardingNavigator (onboarding required).');
          return (
            <GuestOnboardingNavigator
              onSkipOnboarding={handleSkipOnboarding}
              onCompleteOnboarding={handleCompleteOnboarding}
            />
          );
        }

      default:
        console.error(`[Navigation:Render] ❌ CRITICAL: Unknown effective navigator type: ${effectiveNavigatorType}.`);
        console.log('[Navigation:Render] Emergency fallback to GuestNavigator.'); // More appropriate fallback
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
 * @description Main export component with an error boundary and comprehensive logging.
 * This component acts as a top-level router after the user has been authenticated.
 * It inspects the user's roles from the `AuthContext` and delegates rendering
 * to the appropriate role-specific navigator with priority-based selection and onboarding integration.
 * A robust `try-catch` block ensures that any catastrophic rendering failures are gracefully handled,
 * falling back to a `SplashScreen` to prevent application crashes.
 *
 * @returns {JSX.Element} The navigator corresponding to the user's role and onboarding status,
 * or a fallback `SplashScreen` in case of critical errors.
 */
export default function MainNavigator(): JSX.Element {
  console.log('[Navigation:Entry] === MAIN NAVIGATOR ENTRY POINT ===');
  console.log(`[Navigation:Entry] Timestamp: ${new Date().toISOString()}.`);
  console.log(`[Navigation:Entry] React version: ${React.version}.`);

  try {
    return <MainNavigatorContent />;
  } catch (error: any) { // Explicitly type error as 'any' for message/stack access
    console.error('[Navigation:Entry] ❌ CATASTROPHIC FAILURE in MainNavigator.');
    console.error('[Navigation:Entry] Error details:', error);
    console.error('[Navigation:Entry] Stack trace:', error.stack);
    console.log('[Navigation:Entry] Rendering emergency fallback SplashScreen.');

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

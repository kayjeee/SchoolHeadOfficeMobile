/**
 * @component MainNavigator
 * @description A conditional navigator that renders the appropriate UI based on user role with priority-based routing.
 * Implements role switching capability with forced mode override. Maintains strict rendering requirements.
 * 
 * Key Features:
 * 1. Role-based routing with admin > parent > guest priority
 * 2. Forced role switching with context API
 * 3. Fallback mechanisms for invalid states
 * 4. Comprehensive logging
 * 5. Theme integration
 * 
 * @version 2.0.0
 * @author Kagiso
 */
/**
 * @component MainNavigator
 * @description A conditional navigator that renders the appropriate UI based on user role with priority-based routing.
 * Admin role takes precedence over guest role. Includes future role switching capability.
 * It strictly assumes it will be rendered with a valid user object.
 * @author kagiso
 * @version 1.2.0
 */

import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import AdminNavigator from './AdminNavigator';
import ParentNavigator from './ParentNavigator';
import GuestNavigator from './GuestNavigator'; // Assuming you'll create this
import SplashScreen from '../screens/SplashScreen';
import { UserRole } from '../types/User';

/**
 * Determines which navigator to show based on user roles
 * Priority: Admin > Parent > Guest
 * If user has multiple roles, shows highest priority navigator
 */
const determineNavigatorType = (roles: UserRole[]): 'admin' | 'parent' | 'guest' | null => {
  if (!roles || roles.length === 0) {
    console.warn('[Navigation] No roles found for user');
    return null;
  }
  
  // Check roles in priority order
  if (roles.includes('admin')) {
    console.log('[Navigation] Admin navigator selected - admin role detected');
    return 'admin';
  }
  
  if (roles.includes('parent')) {
    console.log('[Navigation] Parent navigator selected - parent role detected');
    return 'parent';
  }
  
  if (roles.includes('guest')) {
    console.log('[Navigation] Guest navigator selected - guest role detected');
    return 'guest';
  }
  
  console.warn(`[Navigation] No valid navigator role found in roles: [${roles.join(', ')}]`);
  return null;
};

/**
 * Component for switching between available user roles
 * Only shows if user has multiple applicable roles
 */
const RoleSwitchButton = ({ 
  currentMode, 
  availableRoles,
  onSwitch 
}: { 
  currentMode: 'admin' | 'parent' | 'guest';
  availableRoles: UserRole[];
  onSwitch: (mode: 'admin' | 'parent' | 'guest') => void;
}) => {
  // Determine what roles user can switch to
  const switchableRoles = availableRoles.filter(role => 
    ['admin', 'parent', 'guest'].includes(role) && role !== currentMode
  );
  
  if (switchableRoles.length === 0) {
    return null; // No switching available
  }
  
  // For now, just switch between admin and guest if both available
  const canSwitchToGuest = currentMode === 'admin' && availableRoles.includes('guest');
  const canSwitchToAdmin = currentMode === 'guest' && availableRoles.includes('admin');
  
  if (!canSwitchToGuest && !canSwitchToAdmin) {
    return null;
  }
  
  const switchText = canSwitchToGuest ? 'Switch to Guest Mode' : 'Switch to Admin Mode';
  const targetMode = canSwitchToGuest ? 'guest' : 'admin';
  
  return (
    <TouchableOpacity 
      style={styles.roleSwitchButton}
      onPress={() => {
        console.log(`[Navigation] Role switch initiated: ${currentMode} -> ${targetMode}`);
        onSwitch(targetMode as 'admin' | 'parent' | 'guest');
      }}
    >
      <Text style={styles.roleSwitchText}>{switchText}</Text>
    </TouchableOpacity>
  );
};

/**
 * This component acts as a router after the user has been authenticated.
 * It inspects the user's roles from the AuthContext and delegates rendering
 * to the appropriate role-specific navigator with priority-based selection.
 *
 * @returns {JSX.Element} The navigator corresponding to the user's role.
 */
export default function MainNavigator(): JSX.Element {
  const { user } = useAuth();
  const [forcedMode, setForcedMode] = useState<'admin' | 'parent' | 'guest' | null>(null);

  // Type Guard: Ensure user exists
  if (!user) {
    console.warn('[Navigation] MainNavigator rendered without a user. This should not happen in a protected route. Showing fallback.');
    return <SplashScreen />;
  }

  // --- Code below this line can now safely assume 'user' is not null ---
  
  console.log(`[Navigation] MainNavigator evaluating roles for user: ${user.email}. Roles: [${user.roles.join(', ')}]`);

  // Determine the appropriate navigator type
  const naturalNavigatorType = determineNavigatorType(user.roles);
  
  // Allow forced mode to override natural selection (for role switching)
  const effectiveNavigatorType = forcedMode && user.roles.includes(forcedMode) 
    ? forcedMode 
    : naturalNavigatorType;

  console.log(`[Navigation] Effective navigator type: ${effectiveNavigatorType}${forcedMode ? ' (forced)' : ' (natural)'}`);

  // Handle role switching
  const handleRoleSwitch = (newMode: 'admin' | 'parent' | 'guest') => {
    if (user.roles.includes(newMode)) {
      console.log(`[Navigation] Role switch executed: ${effectiveNavigatorType} -> ${newMode}`);
      setForcedMode(newMode);
    } else {
      console.error(`[Navigation] Invalid role switch attempted: user does not have ${newMode} role`);
    }
  };

  // Render appropriate navigator based on effective type
  switch (effectiveNavigatorType) {
    case 'admin':
      console.log('[Navigation] Rendering AdminNavigator');
      return (
        <View style={styles.container}>
          <RoleSwitchButton 
            currentMode="admin"
            availableRoles={user.roles}
            onSwitch={handleRoleSwitch}
          />
          <AdminNavigator />
        </View>
      );
      
    case 'parent':
      console.log('[Navigation] Rendering ParentNavigator');
      return (
        <View style={styles.container}>
          <RoleSwitchButton 
            currentMode="parent"
            availableRoles={user.roles}
            onSwitch={handleRoleSwitch}
          />
          <ParentNavigator />
        </View>
      );
      
    case 'guest':
      console.log('[Navigation] Rendering GuestNavigator');
      return (
        <View style={styles.container}>
          <RoleSwitchButton 
            currentMode="guest"
            availableRoles={user.roles}
            onSwitch={handleRoleSwitch}
          />
          <GuestNavigator />
        </View>
      );
      
    default:
      // Fallback for authenticated users without valid navigator roles
      console.warn(`[Navigation] No specific role navigator for roles [${user.roles.join(', ')}]. Rendering default ParentNavigator as fallback.`);
      return <ParentNavigator />;
  }
}

// Styles for the role switch functionality
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  roleSwitchButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    margin: 10,
    alignSelf: 'flex-end',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  roleSwitchText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
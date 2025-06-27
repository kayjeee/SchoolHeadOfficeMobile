/**
 * @component MainNavigator
 * @description A conditional navigator that renders the appropriate UI based on user role with priority-based routing.
 * Admin role takes precedence over guest role. Includes future role switching capability.
 * It strictly assumes it will be rendered with a valid user object.
 * @version 1.2.2
 * @author Kagiso
 */

import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import AdminNavigator from './AdminNavigator';
import ParentNavigator from './ParentNavigator';
import GuestNavigator from './GuestNavigator';
import SplashScreen from '../screens/SplashScreen';
import { UserRole } from '../types/User';
import { useAppTheme } from '../theme/ThemeContext'; // ✅ Kept inside only

// ✅ Determine navigator type based on role
const determineNavigatorType = (roles: UserRole[]): 'admin' | 'parent' | 'guest' | null => {
  if (!roles || roles.length === 0) {
    console.warn('[Navigation] No roles found for user');
    return null;
  }

  if (roles.includes('admin')) return 'admin';
  if (roles.includes('parent')) return 'parent';
  if (roles.includes('guest')) return 'guest';

  console.warn(`[Navigation] No valid role found in roles: [${roles.join(', ')}]`);
  return null;
};

// ✅ Main navigator exported
export default function MainNavigator(): JSX.Element {
  const { user } = useAuth();

  if (!user) {
    console.warn('[Navigation] MainNavigator rendered without a user. Showing fallback.');
    return <SplashScreen />;
  }

  // ✅ Removed ThemeProvider from here
  return <MainNavigatorContent />;
}

// ✅ Content logic based on role, with optional forced override
function MainNavigatorContent(): JSX.Element {
  const { user } = useAuth();
  const { primaryColor } = useAppTheme(); // ✅ Now accessed directly here
  const [forcedMode, setForcedMode] = useState<'admin' | 'parent' | 'guest' | null>(null);

  const naturalNavigatorType = determineNavigatorType(user.roles);
  const effectiveNavigatorType = forcedMode && user.roles.includes(forcedMode) ? forcedMode : naturalNavigatorType;

  const handleRoleSwitch = (newMode: 'admin' | 'parent' | 'guest') => {
    if (user.roles.includes(newMode)) {
      setForcedMode(newMode);
    } else {
      console.error(`[Navigation] Invalid switch attempted: ${newMode}`);
    }
  };

  switch (effectiveNavigatorType) {
    case 'admin':
      return (
        <View style={styles.container}>
          <AdminNavigator /> {/* ✅ themeColor prop removed */}
        </View>
      );
    case 'parent':
      return (
        <View style={styles.container}>
          <ParentNavigator />
        </View>
      );
    case 'guest':
      return (
        <View style={styles.container}>
          <GuestNavigator />
        </View>
      );
    default:
      console.warn('[Navigation] No valid role, defaulting to ParentNavigator.');
      return <ParentNavigator />;
  }
}

// ✅ Styling remains unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

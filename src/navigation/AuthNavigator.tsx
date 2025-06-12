/**
 * @component AuthNavigator
 * @description Manages the navigation stack for the authentication flow.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/Navigation';
import LoginScreen from '../screens/auth/LoginScreen';
// import CompleteProfileScreen from '../screens/auth/CompleteProfileScreen'; // Ready for when you build it

const Stack = createNativeStackNavigator<AuthStackParamList>();

/**
 * Defines the navigation stack for unauthenticated users, primarily the Login screen.
 * It is rendered when no user is found in the AuthContext.
 *
 * @returns {JSX.Element} A stack navigator containing authentication screens.
 */
export default function AuthNavigator(): JSX.Element {
  console.log('[Navigation] Rendering AuthNavigator: User is not authenticated.');
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      {/* 
        Uncomment when you build the screen for handling email-less social logins
        <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
      */}
    </Stack.Navigator>
  );
}
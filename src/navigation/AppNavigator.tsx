/**
 * @component AppNavigator
 * @description The root navigation component for the application. It orchestrates
 * the display of the splash screen, authentication flow, or the main application
 * based on the authentication state.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import SplashScreen from '../screens/SplashScreen';
import { navigationRef } from './RootNavigation'; // <-- IMPORT THE GLOBAL REF

/**
 * This top-level navigator component serves as the entry point for all application routing.
 * It subscribes to the AuthContext to determine the user's authentication status.
 * - If the app is initializing, it shows a SplashScreen.
 * - If the user is not authenticated, it renders the AuthNavigator.
 * - If the user is authenticated, it renders the MainNavigator, which then handles role-based routing.
 *
 * It also includes a navigation state change logger for debugging purposes.
 * @returns {JSX.Element} The configured NavigationContainer with the appropriate navigator.
 */
export default function AppNavigator(): JSX.Element {
  const { user, isLoading } = useAuth();

  // You can still keep your logging logic if you want, but you don't need a separate ref for it
  // as the imported navigationRef will have the same state.
  const routeNameRef = React.useRef<string | undefined>();
  const onReady = () => {
    routeNameRef.current = navigationRef.current?.getCurrentRoute()?.name;
    console.log(`[Navigation] Container is ready. Initial route: ${routeNameRef.current}`);
  };

  const onStateChange = () => {
    const previousRouteName = routeNameRef.current;
    const currentRouteName = navigationRef.current?.getCurrentRoute()?.name;

    if (previousRouteName !== currentRouteName) {
      routeNameRef.current = currentRouteName;
      console.log(`[Navigation] Navigated from '${previousRouteName}' to '${currentRouteName}'`);
    }
  };


  console.log('[Navigation] AppNavigator evaluating auth state:', {
    isLoading,
    hasUser: !!user,
  });

  return (
    <NavigationContainer
      ref={navigationRef} // <-- PASS THE GLOBAL REF
      onReady={onReady}
      onStateChange={onStateChange}
    >
      {isLoading ? (
        <SplashScreen />
      ) : user ? (
        <MainNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}

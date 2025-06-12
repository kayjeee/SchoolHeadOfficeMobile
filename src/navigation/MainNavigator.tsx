/**
 * @component MainNavigator
 * @description A conditional navigator that renders the appropriate UI based on user role.
 * It strictly assumes it will be rendered with a valid user object.
 * @author kagiso
 * @version 1.1.0
 */

import React from 'react';
import { useAuth } from '../../auth/AuthContext';
import AdminNavigator from './AdminNavigator';
import ParentNavigator from './ParentNavigator';
import SplashScreen from '../screens/SplashScreen';

/**
 * This component acts as a router after the user has been authenticated.
 * It inspects the user's roles from the AuthContext and delegates rendering
 * to the appropriate role-specific navigator.
 *
 * @returns {JSX.Element} The navigator corresponding to the user's role.
 */
export default function MainNavigator(): JSX.Element {
  // Line 23, where the error is reported.
  const { user } = useAuth();

  // This 'if' block is a "Type Guard".
  // If the user object is null or undefined for any reason, this component
  // will stop execution here and render a fallback. This is the crucial fix.
  if (!user) {
    console.warn('[Navigation] MainNavigator rendered without a user. This should not happen in a protected route. Showing fallback.');
    return <SplashScreen />;
  }

  // --- Code below this line can now safely assume 'user' is not null ---
  
  console.log(`[Navigation] MainNavigator evaluating roles for user: ${user.email}. Roles: [${user.roles.join(', ')}]`);

  // Role-based routing logic. Priority matters.
  // We can now safely access 'user.roles' without optional chaining ('?').
  if (user.roles.includes('admin')) {
    return <AdminNavigator />;
  }
  
  if (user.roles.includes('parent')) {
    // return <ParentNavigator />; // Enable when ParentNavigator is created
  }
  
  // Fallback for any other authenticated user (e.g., 'student' or 'guest')
  console.log(`[Navigation] No specific role navigator for roles [${user.roles.join(', ')}]. Rendering default navigator.`);
  return <ParentNavigator />; // Example default
}
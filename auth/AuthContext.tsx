/**
 * @file auth/AuthContext.tsx
 * @component AuthProvider
 * @description Provides a live Auth0 client instance and authentication state to the app.
 * The Auth0 client is instantiated here to ensure it's tied to the React component lifecycle.
 * @author kagiso
 * @version 3.0.0
 */

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useApolloClient } from '@apollo/client';
import Auth0, { Credentials } from 'react-native-auth0'; // Import the main class
import { auth0Config } from './auth0'; // Import the configuration
import { UserProfile, UserRole } from '../src/types/User'; // Adjust path

/**
 * @interface AuthContextType
 * @description The shape of the context value. It now includes the live auth0 client instance.
 */
interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  auth0: Auth0; // The live Auth0 client instance
  establishSession: (credentials: Credentials) => Promise<UserProfile>;
  logout: () => Promise<void>;
}


const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ========================================================================
// THIS IS THE FUNCTION TO FIX
// ========================================================================
/**
 * Helper function to extract custom roles from an Auth0 user profile.
 * Roles are typically stored in a custom namespace defined in an Auth0 Rule.
 * @param {any} userInfo - The raw user info object from Auth0.
 * @returns {UserRole[]} An array of roles, defaulting to ['guest'].
 */
const extractRolesFromAuth0 = (userInfo: any): UserRole[] => {
  // IMPORTANT: Replace this namespace with the one you defined in your Auth0 Rules.
  const namespace = 'https://schoolheadoffice.com/roles';
  
  // This line is CRUCIAL. If the namespace is not found on the userInfo object,
  // it will default to the array ['guest']. This guarantees it ALWAYS returns an array.
  return userInfo[namespace] || ['guest'];
};
// ========================================================================

/**
 * @component AuthProvider
 * @description Manages the global authentication state. Critically, it creates the Auth0
 * client instance within its lifecycle and provides it via context.
 */
export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const apolloClient = useApolloClient();

  // Create the Auth0 instance here, tied to the Provider's lifecycle.
  // useMemo ensures it's only created once.
  const auth0 = useMemo(() => new Auth0(auth0Config), []);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  const establishSession = async (credentials: Credentials): Promise<UserProfile> => {
    try {
      // We now use the `auth0` instance created within this component.
      const userInfo = await auth0.auth.userInfo({ token: credentials.accessToken });

      if (!userInfo.sub || !userInfo.email) {
        throw new Error('Auth0 ID (sub) or Email is missing from user profile.');
      }
      const roles = extractRolesFromAuth0(userInfo);
      const userProfile: UserProfile = {
        auth0Id: userInfo.sub,
        email: String(userInfo.email).toLowerCase(),
        name: userInfo.name || 'User',
        picture: userInfo.picture,
        roles: roles,
      };
      setUser(userProfile);
      return userProfile;
    } catch (error) {
      setUser(null);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Use the component's auth0 instance here as well.
      await auth0.webAuth.clearSession({});
      setUser(null);
      await apolloClient.clearStore();
    } catch (error) {
      console.error('[AuthContext] Logout failed:', error);
    }
  };

  const value = { user, isLoading, auth0, establishSession, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
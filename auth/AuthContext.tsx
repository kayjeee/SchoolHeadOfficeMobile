/**
 * @file auth/AuthContext.tsx
 * @component AuthProvider
 * @description Provides authentication state and logic for the application.
 * This provider orchestrates a complete authentication and user-syncing flow:
 * 1. Authenticates with Auth0.
 * 2. Fetches or creates the user in the application's own database (via Apollo).
 * 3. Fetches roles from the Auth0 Management API.
 * 4. Determines business-logic roles (e.g., 'admin' for school owners).
 * 5. Provides a unified UserProfile object to the rest of the app.
 * @author kagiso
 * @version 5.1.0
 */

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useApolloClient, gql } from '@apollo/client';
import Auth0, { Credentials, User as Auth0User } from 'react-native-auth0';
import { Platform } from 'react-native';
import { UserProfile, UserRole } from '../src/types/User';
import { updateApolloClient } from '../apollo/client'; // Import Apollo token updater

// --- Auth0 Configuration ---
export const auth0Config = {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
  redirectUri: Platform.select({
    ios: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/ios/com.schoolheadofficemobile/callback',
    android: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/android/com.schoolheadofficemobile/callback'
  })
};

// --- GraphQL Definitions ---
const GET_USER_BY_AUTH0_ID = gql`
  query GetUserByAuth0Id($auth0Id: String!) {
    userByAuth0Id(auth0Id: $auth0Id) { _id, auth0Id, email, name, roles }
  }
`;
const CREATE_USER = gql`
  mutation CreateUser($auth0Id: String!, $email: String!, $name: String!) {
    createUser(data: { auth0Id: $auth0Id, email: $email, name: $name }) { _id, auth0Id, email, name, roles }
  }
`;

// --- Context Definition ---
interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  auth0: Auth0;
  establishSession: (credentials: Credentials) => Promise<UserProfile>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Auth Provider Component ---
export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const apolloClient = useApolloClient();
  const auth0 = useMemo(() => new Auth0(auth0Config), []);
  
  // Get machine IP for local development (replace with your actual IP)
  const LOCAL_IP = '192.168.1.100';
  const BACKEND_BASE_URL = `http://${LOCAL_IP}:4000`;

  useEffect(() => {
    setIsLoading(false);
  }, []);

  // --- Private Helper Functions ---

  /**
   * Fetches Auth0 Management API token from backend
   */
  const _getManagementApiToken = async (): Promise<string> => {
    console.log('[AuthContext] 🚀 Fetching Management API token...');
    try {
      const response = await fetch(`${BACKEND_BASE_URL}/api/getAccessToken`);
      if (!response.ok) throw new Error(`Token fetch failed: ${response.status}`);
      
      const { accessToken } = await response.json();
      if (!accessToken) throw new Error('No access token in response');
      
      console.log('[AuthContext] ✅ Management token received');
      return accessToken;
    } catch (error) {
      console.error('[AuthContext] ❌ Management token error:', error);
      throw error;
    }
  };

  /**
   * Fetches roles from Auth0 Management API
   */
  const _fetchAuth0ApiRoles = async (managementToken: string, userId: string): Promise<UserRole[]> => {
    console.log(`[AuthContext] 🚀 Fetching roles for: ${userId}`);
    try {
      const response = await fetch(
        `https://${auth0Config.domain}/api/v2/users/${userId}/roles`,
        { headers: { Authorization: `Bearer ${managementToken}` } }
      );
      
      if (!response.ok) throw new Error(`Roles API failed: ${response.status}`);
      
      const rolesData = await response.json();
      return Array.isArray(rolesData) 
        ? rolesData.map((role: any) => role.name)
        : [];
    } catch (error) {
      console.warn('[AuthContext] ⚠️ Role fetch failed. Proceeding without roles');
      return [];
    }
  };

  /**
   * Checks MongoDB for existing user
   */
  const _getUserFromDB = async (auth0Id: string): Promise<UserProfile | null> => {
    try {
      const { data } = await apolloClient.query({
        query: GET_USER_BY_AUTH0_ID,
        variables: { auth0Id },
        fetchPolicy: 'network-only'
      });
      return data?.userByAuth0Id || null;
    } catch (error) {
      console.log('[AuthContext] User not found in DB (new user)', error.message);
      return null;
    }
  };

  /**
   * Creates new user in MongoDB
   */
  const _createUserInDB = async (auth0UserInfo: Auth0User): Promise<UserProfile> => {
    try {
      const { data } = await apolloClient.mutate({
        mutation: CREATE_USER,
        variables: {
          auth0Id: auth0UserInfo.sub,
          email: String(auth0UserInfo.email).toLowerCase(),
          name: auth0UserInfo.name || 'New User',
        },
      });
      
      if (!data?.createUser) throw new Error('User creation failed');
      return data.createUser;
    } catch (error) {
      console.error('[AuthContext] ❌ User creation failed:', error);
      throw error;
    }
  };

  /**
   * Checks if user is a school admin
   */
  const _isUserSchoolAdmin = async (auth0Id: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `${BACKEND_BASE_URL}/api/v1/users/${encodeURIComponent(auth0Id)}/schools`
      );
      
      if (!response.ok) return false;
      
      const result = await response.json();
      return result.success && 
             Array.isArray(result.data?.schools) && 
             result.data.schools.length > 0;
    } catch (error) {
      console.error('[AuthContext] ❌ School check failed:', error);
      return false;
    }
  };

  // --- Main Session Flow ---

  /**
   * Orchestrates the entire authentication flow
   */
  const establishSession = async (credentials: Credentials): Promise<UserProfile> => {
    console.log('\n--- [AuthContext] 🎬 Starting Auth Flow ---');
    try {
      // 1. Update Apollo with access token
      updateApolloClient(credentials.accessToken);
      
      // 2. Get user info from Auth0
      console.log('[AuthContext] ➡️ Step 1: Getting Auth0 user info...');
      const auth0UserInfo = await auth0.auth.userInfo({ token: credentials.accessToken });
      
      if (!auth0UserInfo.sub || !auth0UserInfo.email) {
        throw new Error('Invalid Auth0 user data');
      }

      // 3. Find or create user in DB
      console.log('[AuthContext] ➡️ Step 2: Syncing with database...');
      let userFromDB = await _getUserFromDB(auth0UserInfo.sub);
      if (!userFromDB) {
        userFromDB = await _createUserInDB(auth0UserInfo);
        console.log('[AuthContext] ✅ New user created');
      }

      // 4. Get roles from Auth0 Management API
      console.log('[AuthContext] ➡️ Step 3: Fetching roles...');
      const managementToken = await _getManagementApiToken();
      const auth0ApiRoles = await _fetchAuth0ApiRoles(managementToken, auth0UserInfo.sub);

      // 5. Check business logic roles
      console.log('[AuthContext] ➡️ Step 4: Checking admin status...');
      const isSchoolAdmin = await _isUserSchoolAdmin(auth0UserInfo.sub);
      
      // 6. Combine all roles
      const combinedRoles = [
        ...(userFromDB.roles || []),
        ...auth0ApiRoles,
        ...(isSchoolAdmin ? ['admin'] : [])
      ];
      const finalRoles = [...new Set(combinedRoles)];

      // 7. Create unified profile
      const finalUserProfile: UserProfile = {
        ...userFromDB,
        auth0Id: auth0UserInfo.sub,
        email: String(auth0UserInfo.email).toLowerCase(),
        picture: auth0UserInfo.picture,
        roles: finalRoles,
      };

      console.log('--- [AuthContext] ✅ Auth Flow Complete ---');
      setUser(finalUserProfile);
      return finalUserProfile;

    } catch (error) {
      console.error('--- [AuthContext] ❌ Auth Flow Failed ---', error);
      setUser(null);
      await apolloClient.clearStore();
      throw error;
    }
  };

  /**
   * Handles user logout
   */
  const logout = async () => {
    try {
      await auth0.webAuth.clearSession({});
      updateApolloClient(null); // Clear Apollo token
      setUser(null);
      await apolloClient.clearStore();
      console.log('[AuthContext] ✅ Logout successful');
    } catch (error) {
      console.error('[AuthContext] ❌ Logout failed:', error);
    }
  };

  const value = { user, isLoading, auth0, establishSession, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
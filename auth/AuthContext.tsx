/**
 * AUTHENTICATION CONTEXT PROVIDER
 * 
 * NASA-STYLE LOGGING STANDARDS:
 * [SEVERITY] [TIMESTAMP] [MODULE] :: [MESSAGE] [CONTEXT]
 * 
 * Authentication Flow:
 * 1. Authenticate user via Auth0 SDK
 * 2. Fetch Auth0 user profile
 * 3. Retrieve Auth0 Management API token
 * 4. Fetch Auth0 roles (RBAC permissions)
 * 5. Check/load user from backend database
 * 6. Create user in DB if not found
 * 7. Determine app-level roles
 * 8. Update user roles in backend
 * 9. Set user in React context and return user profile
 * 
 * @author Kagiso
 * @version 6.5.0
 */

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  ReactNode,
} from 'react';
import { useApolloClient, gql } from '@apollo/client';
import Auth0, { Credentials, User as Auth0User } from 'react-native-auth0';
import { Platform } from 'react-native';
import { UserProfile, UserRole } from '../src/types/User';
import apolloClient from '../apollo/client'; // Import configured Apollo client

// NASA-style log formatter
const nasaLog = (severity: string, module: string, message: string, context?: object) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    severity,
    module,
    message,
    ...context
  };
  console.log(JSON.stringify(logEntry));
};

// Auth0 Config
const auth0Config = {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
  redirectUri: Platform.select({
    ios: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/ios/com.schoolheadofficemobile/callback',
    android: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/android/com.schoolheadofficemobile/callback',
  }),
};

// GraphQL Queries & Mutations
const GET_USER_BY_AUTH0_ID = gql`
  query GetUserByAuth0Id($auth0Id: String!) {
    userByAuth0Id(auth0Id: $auth0Id) {
      _id
      auth0Id: auth0_id  # Alias to match server response
      email
      name
      roles
      schools {
        _id
        name
      }
    }
  }
`;

const CREATE_USER = gql`
  mutation CreateUser($auth0Id: String!, $email: String!, $name: String!) {
    createUser(data: { auth0Id: $auth0Id, email: $email, name: $name }) {
      _id
      auth0Id
      email
      name
      roles
      schools {
        _id
        name
      }
    }
  }
`;

const UPDATE_USER_ROLES = gql`
  mutation UpdateUserRoles($auth0Id: String!, $roles: [String!]!) {
    updateUserRoles(auth0Id: $auth0Id, roles: $roles) {
      _id
      roles
    }
  }
`;

// Auth Context
interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  auth0: Auth0;
  establishSession: (credentials: Credentials) => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const client = useApolloClient(); // Use Apollo client hook
  const auth0 = useMemo(() => new Auth0(auth0Config), []);

  // Fetch Auth0 Management API Token
  const fetchManagementToken = async (): Promise<string> => {
    nasaLog('DEBUG', 'AUTH', 'Requesting management token');
    
    try {
      const res = await fetch(`https://${auth0Config.domain}/oauth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: 'ozF8U3tIG612iT12nUxZL8bon05ra1NJ',
          client_secret: 'TNvfeW3TpYlH-mn71oGQPiL9BvQ7T2B4LjuYND0aENvGiMj40pgsPV4H10rPetwx',
          audience: `https://${auth0Config.domain}/api/v2/`,
          grant_type: 'client_credentials',
        }),
      });

      if (!res.ok) {
        const errorBody = await res.text();
        nasaLog('ERROR', 'AUTH', 'Management token fetch failed', {
          status: res.status,
          error: errorBody
        });
        throw new Error(`HTTP ${res.status}: ${errorBody}`);
      }

      const data = await res.json();
      nasaLog('INFO', 'AUTH', 'Management token received', {
        tokenLength: data.access_token?.length || 0
      });
      return data.access_token;
    } catch (error: any) {
      nasaLog('CRIT', 'AUTH', 'Critical token fetch failure', {
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  };

  // Get Roles from Auth0 Management API
  const fetchUserRoles = async (token: string, userId: string): Promise<string[]> => {
    nasaLog('DEBUG', 'AUTH', 'Fetching Auth0 roles', { userId });
    
    try {
      const res = await fetch(`https://${auth0Config.domain}/api/v2/users/${userId}/roles`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorBody = await res.text();
        nasaLog('ERROR', 'AUTH', 'Role fetch failed', {
          status: res.status,
          error: errorBody
        });
        throw new Error(`HTTP ${res.status}: ${errorBody}`);
      }

      const roles = await res.json();
      const roleNames = roles.map((role: any) => role.name);
      nasaLog('INFO', 'AUTH', 'Auth0 roles retrieved', {
        userId,
        roles: roleNames,
        count: roleNames.length
      });
      return roleNames;
    } catch (error: any) {
      nasaLog('ERROR', 'AUTH', 'Role fetch operation failed', {
        userId,
        error: error.message
      });
      throw error;
    }
  };

  // Get App Roles Based on Business Logic
  const determineAppRoles = (profile: UserProfile | null): UserRole[] => {
    // Handle new users and existing users without schools
    if (!profile || !profile.schools || profile.schools.length === 0) {
      nasaLog('INFO', 'AUTH', 'Assigning guest role');
      return ['guest'];
    }
    
    nasaLog('INFO', 'AUTH', 'Assigning admin role');
    return ['admin'];
  };

  // Get User from Backend
  const getUserFromDB = async (auth0Id: string): Promise<UserProfile | null> => {
    nasaLog('DEBUG', 'AUTH', 'DB user lookup', { auth0Id });
    
    try {
      const { data, error } = await client.query({
        query: GET_USER_BY_AUTH0_ID,
        variables: { auth0Id },
        fetchPolicy: 'network-only',
        errorPolicy: 'all'
      });

      if (error) {
        nasaLog('WARN', 'AUTH', 'Partial user data error', {
          auth0Id,
          error: error.message
        });
      }

      const user = data?.userByAuth0Id ?? null;
      if (user) {
        nasaLog('INFO', 'AUTH', 'User found in DB', {
          userId: user._id,
          schoolCount: user.schools?.length || 0
        });
      } else {
        nasaLog('NOTICE', 'AUTH', 'User not found in DB', { auth0Id });
      }
      
      return user;
    } catch (err: any) {
      nasaLog('ERROR', 'AUTH', 'DB lookup failed', {
        auth0Id,
        error: err.message,
        graphQLErrors: err.graphQLErrors?.map((e: any) => e.message)
      });
      return null;
    }
  };

  // Create User in DB
  const createUserInDB = async (auth0User: Auth0User): Promise<UserProfile> => {
    nasaLog('NOTICE', 'AUTH', 'Creating new user in DB', {
      auth0Id: auth0User.sub,
      email: auth0User.email
    });
    
    try {
      const { data, errors } = await client.mutate({
        mutation: CREATE_USER,
        variables: {
          auth0Id: auth0User.sub,
          email: auth0User.email?.toLowerCase() || '',
          name: auth0User.name || 'Unnamed User',
        },
      });

      if (errors || !data?.createUser) {
        const errorMsg = errors?.map(e => e.message).join(', ') || 'No data returned';
        nasaLog('ERROR', 'AUTH', 'User creation failed', {
          auth0Id: auth0User.sub,
          error: errorMsg
        });
        throw new Error(`User creation failed: ${errorMsg}`);
      }

      nasaLog('INFO', 'AUTH', 'User created successfully', {
        userId: data.createUser._id
      });
      return data.createUser;
    } catch (error: any) {
      nasaLog('CRIT', 'AUTH', 'Critical user creation failure', {
        auth0Id: auth0User.sub,
        error: error.message
      });
      throw error;
    }
  };

  // MAIN AUTH FLOW: Establish Session
  const establishSession = async (credentials: Credentials): Promise<UserProfile | null> => {
    nasaLog('INFO', 'AUTH', 'Session establishment started');
    setIsLoading(true);
    
    try {
      // 1. Get Auth0 user profile
      nasaLog('DEBUG', 'AUTH', 'Fetching Auth0 user info');
      const auth0User = await auth0.auth.userInfo({ token: credentials.accessToken });
      
      if (!auth0User) {
        nasaLog('ALERT', 'AUTH', 'Auth0 user info is null');
        throw new Error('Auth0 user data is missing');
      }
      
      nasaLog('INFO', 'AUTH', 'Auth0 user profile received', {
        userId: auth0User.sub,
        email: auth0User.email
      });

      // 2. Get Management API token
      const managementToken = await fetchManagementToken();
      
      // 3. Fetch Auth0 roles
      const auth0Roles = await fetchUserRoles(managementToken, auth0User.sub);
      
      // 4. Check user in backend
      let appUser = await getUserFromDB(auth0User.sub);
      const isNewUser = !appUser;
      
      // 5. Create user if not found
      if (isNewUser) {
        appUser = await createUserInDB(auth0User);
      }
      
      // 6. Determine app-level roles
      const appRoles = determineAppRoles(appUser);
      
      // 7. Update roles in backend
      const allRoles = [...appRoles, ...auth0Roles];
      nasaLog('DEBUG', 'AUTH', 'Updating user roles', {
        auth0Id: auth0User.sub,
        roles: allRoles
      });
      
      await client.mutate({
        mutation: UPDATE_USER_ROLES,
        variables: { 
          auth0Id: auth0User.sub, 
          roles: allRoles
        },
      });

      // 8. Create final user profile
      const finalUser: UserProfile = {
        ...(appUser || {}),
        roles: allRoles,
        auth0Id: auth0User.sub,
        // Ensure critical fields exist with fallbacks
        email: appUser?.email || auth0User.email || '',
        name: appUser?.name || auth0User.name || 'Unnamed User',
        _id: appUser?._id || 'unknown',
        schools: appUser?.schools || []
      };
      
      // 9. Set user in context
      setUser(finalUser);
      
      nasaLog('NOTICE', 'AUTH', 'Session established', {
        userId: finalUser._id,
        email: finalUser.email,
        roles: finalUser.roles,
        isNewUser
      });

      // 10. Return the user profile
      return finalUser;
    } catch (error: any) {
      nasaLog('ERROR', 'AUTH', 'Session establishment failed', {
        error: error.message,
        stack: error.stack
      });
      // Ensure clean state on failure
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
      nasaLog('DEBUG', 'AUTH', 'Session flow completed');
    }
  };

  // Logout process
  const logout = async () => {
    nasaLog('INFO', 'AUTH', 'Logout initiated');
    
    try {
      await auth0.webAuth.clearSession();
      setUser(null);
      nasaLog('NOTICE', 'AUTH', 'User logged out successfully');
    } catch (err: any) {
      nasaLog('ERROR', 'AUTH', 'Logout failed', {
        error: err.message
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        auth0,
        establishSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook for consuming AuthContext
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    nasaLog('ERROR', 'AUTH', 'useAuth used outside provider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
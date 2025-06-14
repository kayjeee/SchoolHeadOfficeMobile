/**
 * @component LoginScreen
 * @description The main screen for user authentication. It gets a live Auth0 client
 * from the AuthContext to initiate the native login flow, then syncs the user with the backend.
 * @author kagiso
 * @version 3.0.0
 */

import React, { useState } from 'react';
import { View, StyleSheet, Alert, Image, Text, ActivityIndicator, Platform } from 'react-native';
// This is the only auth import you need in this file.
import { useAuth } from '../../../auth/AuthContext';
import { gql, useMutation } from '@apollo/client';
import { colors } from '../../theme/colors';
import PrimaryToggleSelector from '../../components/PrimaryToggleSelector';
import ToggleSelector from '../../components/ToggleSelector';
import AuthButton from '../../components/AuthButton';

// The GraphQL mutation to sync the user with your backend database.
const CREATE_OR_UPDATE_USER = gql`
  mutation CreateOrUpdateUser($email: String!, $name: String!, $auth0_id: String!) {
    createOrUpdateUser(email: $email, name: $name, auth0_id: $auth0Id) {
      _id
      email
      name
    }
  }
`;

/**
 * Renders the user interface for signing in or signing up.
 */
export default function LoginScreen() {
  // Get the live, initialized auth0 client AND the establishSession function from the context.
  const { establishSession, auth0 } = useAuth();
  
  const [createOrUpdateUser] = useMutation(CREATE_OR_UPDATE_USER);
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [userType, setUserType] = useState<'personal' | 'business'>('personal');

  /**
   * Handles the entire login process.
   */
  // LoginScreen.tsx - Improved error handling
const handleLoginPress = async () => {
  setLoading(true);
  try {
    const credentials = await auth0.webAuth.authorize({
      scope: 'openid profile email',
    });
    
    const userProfile = await establishSession(credentials);
    
    if (!userProfile) {
      throw new Error('Session establishment failed');
    }
    
    // Optional: Only needed if you have separate user sync
    await createOrUpdateUser({
      variables: {
        email: userProfile.email || '',
        name: userProfile.name || '',
        auth0_id: userProfile.auth0Id,
      },
    });
  } catch (error: any) {
    if (error.code !== 'a0.session.user_cancelled') {
      Alert.alert('Login Failed', error.message);
    }
  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.container}>
      <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />

      <PrimaryToggleSelector selected={authMode} onChange={setAuthMode} />
      <ToggleSelector selected={userType} onChange={setUserType} />

      <Text style={styles.welcomeText}>
        {authMode === 'signin'
          ? `Sign in as ${userType === 'personal' ? 'Personal' : 'Business'} User`
          : `Sign up to SchoolHeadOffice`}
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <AuthButton
          text={authMode === 'signin' ? 'Continue' : 'Create Account'}
          onPress={handleLoginPress}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 16,
    color: colors.primary,
    marginVertical: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});
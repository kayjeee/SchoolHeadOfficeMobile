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
  mutation CreateOrUpdateUser($email: String!, $name: String!, $auth0Id: String!) {
    createOrUpdateUser(email: $email, name: $name, auth0Id: $auth0Id) {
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
  const handleLoginPress = async () => {
    setLoading(true);
    try {
      console.log('[LoginScreen] User pressed login. Triggering Auth0 authorize flow...');
      
      // 1. Use the 'auth0' instance from the context to trigger the native flow.
      // This instance was created in AuthProvider and has the correct native context.
      const credentials = await auth0.webAuth.authorize({
        scope: 'openid profile email',
        ...(Platform.OS === 'android' && {
          redirectUrl: 'com.schoolheadofficemobile.auth0://dev-t0o26rre86m7t8lo.us.auth0.com/android/com.schoolheadofficemobile/callback',
        })
      });
      
      console.log('[LoginScreen] Auth0 flow successful. Establishing session in context...');
      
      // 2. Pass credentials to the context and get the normalized profile back.
      const userProfile = await establishSession(credentials);

      console.log('[LoginScreen] Session established. Syncing user with backend...');

      // 3. Call the GraphQL mutation to save/update the user in your database.
      await createOrUpdateUser({
        variables: {
          email: userProfile.email,
          name: userProfile.name,
          auth0Id: userProfile.auth0Id,
        },
      });

      console.log('[LoginScreen] User synced with backend. Awaiting navigation change.');

    } catch (error: any) {
      console.error('[LoginScreen] Login process failed:', error);
      if (error.code !== 'a0.session.user_cancelled') {
        Alert.alert(
          'Login Failed',
          error.message || 'An unexpected error occurred during login. Please try again.'
        );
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
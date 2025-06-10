// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, StyleSheet, Alert, Image, Text } from 'react-native';
import { auth0 } from '../../auth/auth0';
import { useAuth } from '../../auth/AuthContext';
import { gql, useMutation } from '@apollo/client';
import { colors } from '../theme/colors';
import PrimaryToggleSelector from '../components/PrimaryToggleSelector';
import ToggleSelector from '../components/ToggleSelector';
import AuthButton from '../components/AuthButton';

const CREATE_OR_UPDATE_USER = gql`
  mutation CreateOrUpdateUser($email: String!, $name: String!, $auth0Id: String!) {
    createOrUpdateUser(email: $email, name: $name, auth0Id: $auth0Id) {
      _id
      email
      name
    }
  }
`;

export default function LoginScreen() {
  const { setAccessToken } = useAuth();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [userType, setUserType] = useState<'personal' | 'business'>('personal');
  const [createOrUpdateUser] = useMutation(CREATE_OR_UPDATE_USER);

  const handleLogin = async () => {
    try {
      const credentials = await auth0.webAuth.authorize({ scope: 'openid profile email' });
      const userInfo = await auth0.auth.userInfo({ token: credentials.accessToken });

      setAccessToken(credentials.accessToken);

      await createOrUpdateUser({
        variables: {
          email: userInfo.email,
          name: userInfo.name || 'No name provided',
          auth0Id: userInfo.sub,
        },
      });

      Alert.alert('Success', `Welcome ${userInfo.name || userInfo.email}`);
    } catch (error) {
      console.error('Login failed:', error);
      Alert.alert('Login failed', error.message || 'Something went wrong.');
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />

      <PrimaryToggleSelector selected={authMode} onChange={setAuthMode} />
      <ToggleSelector selected={userType} onChange={setUserType} />

      <Text style={styles.welcomeText}>
        {authMode === 'signin'
          ? `Sign in as ${userType === 'personal' ? 'Personal' : 'Business'} User`
          : `Sign up to SchoolHeadOffice`}
      </Text>

      <AuthButton
        text={authMode === 'signin' ? 'Continue' : 'Create Account'}
        onPress={handleLogin}
      />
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

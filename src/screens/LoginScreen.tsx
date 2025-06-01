// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Alert } from 'react-native';
import { colors } from '../theme/colors';
import ToggleSelector from '../components/ToggleSelector';
import AuthButton from '../components/AuthButton';
import { auth0 } from '../../auth/auth0';
import { useAuth } from '../../auth/AuthContext';
import { gql, useMutation } from '@apollo/client';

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
  const [selectedMode, setSelectedMode] = useState<'personal' | 'business'>('personal');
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
      <Image
        source={require('../assets/logo.png')} // Replace with your SchoolHeadOffice logo
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Login to SchoolHeadOffice</Text>

      <ToggleSelector selected={selectedMode} onChange={setSelectedMode} />

      <AuthButton
        title={`Continue as ${selectedMode === 'personal' ? 'Personal' : 'Business'} User`}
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
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 24,
    textAlign: 'center',
  },
});

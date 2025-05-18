// screens/LoginScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { auth0 } from '../auth/auth0';
import { useAuth } from '../auth/AuthContext';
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

  const [createOrUpdateUser] = useMutation(CREATE_OR_UPDATE_USER);

  const handleLogin = async () => {
    try {
      const credentials = await auth0.webAuth.authorize({ scope: 'openid profile email' });
      const userInfo = await auth0.auth.userInfo({ token: credentials.accessToken });

      // ✅ Save accessToken to context
      setAccessToken(credentials.accessToken);

      // ✅ Send user info to GraphQL to create or update in MongoDB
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
      <Text style={styles.title}>Welcome to SchoolHeadOffice</Text>
      <Button title="Login with Auth0" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 22, marginBottom: 20, textAlign: 'center' },
});

// src/screens/BusinessLogin.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AuthButton from '../components/AuthButton';

export default function BusinessLogin() {
  const handleBusinessLogin = () => {
    // Logic for business login via Auth0 or other
    console.log('Business login pressed');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Business Login</Text>
      <AuthButton title="Login as Business User" onPress={handleBusinessLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
});

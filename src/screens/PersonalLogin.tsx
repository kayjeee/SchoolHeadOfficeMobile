// src/screens/PersonalLogin.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PersonalLogin() {
 
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Personal Login</Text>
    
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

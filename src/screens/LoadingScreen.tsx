// screens/LoadingScreen.tsx
/**
 * @fileoverview Loading Screen Component
 * @description This component displays a full-screen loading indicator,
 * typically used during data fetching, authentication processes,
 * or any asynchronous operations where user feedback is needed.
 */
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#0000ff" />
      <Text style={styles.loadingText}>Loading, please wait...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5', // Light background color
  },
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    color: '#333',
  },
});

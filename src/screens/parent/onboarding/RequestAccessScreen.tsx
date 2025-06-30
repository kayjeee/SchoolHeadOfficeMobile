// screens/parent/onboarding/RequestAccessScreen.tsx
/**
 * @fileoverview Request Access Screen for Parent Onboarding
 * @description This screen allows a parent user to formally request access to
 * the previously selected school.
 */
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function RequestAccessScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request School Access</Text>
      <Text style={styles.description}>
        To finalize your school association, please submit a request for access.
        The school administrator will review and approve your request.
      </Text>
      {/* Placeholder for access request form/details */}
      <View style={styles.placeholderBox}>
        <Text style={styles.placeholderText}>[Access Request Form/Details Here]</Text>
      </View>
      <Button
        title="Next: Swear Honesty"
        onPress={() => navigation.navigate('SwearHonesty')}
        color="#007bff"
      />
      <View style={styles.buttonSpacer} />
      <Button
        title="Back"
        onPress={() => navigation.goBack()}
        color="#6c757d" // Example back button color
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#555',
  },
  placeholderBox: {
    width: '90%',
    height: 120,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  placeholderText: {
    color: '#888',
    fontStyle: 'italic',
  },
  buttonSpacer: {
    height: 10, // Space between buttons
  },
});

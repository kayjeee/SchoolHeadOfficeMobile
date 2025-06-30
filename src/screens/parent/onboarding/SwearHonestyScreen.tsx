// screens/parent/onboarding/SwearHonestyScreen.tsx
/**
 * @fileoverview Swear Honesty Screen for Parent Onboarding
 * @description This screen requires a parent user to declare their honesty
 * regarding their identity and intentions for using the application.
 */
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function SwearHonestyScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Declaration of Honesty</Text>
      <Text style={styles.description}>
        By proceeding, you affirm that all information provided is accurate and truthful,
        and that you are the legal guardian or authorized parent of the child(ren) you are registering.
      </Text>
      {/* Placeholder for checkbox/confirmation */}
      <View style={styles.placeholderBox}>
        <Text style={styles.placeholderText}>[Checkbox: "I agree to the terms and conditions"]</Text>
      </View>
      <Button
        title="Next: Select Child's Grade"
        onPress={() => navigation.navigate('SelectChildGrade')}
        color="#007bff"
      />
      <View style={styles.buttonSpacer} />
      <Button
        title="Back"
        onPress={() => navigation.goBack()}
        color="#6c757d"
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
    height: 80,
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
    height: 10,
  },
});

// screens/parent/onboarding/SelectChildGradeScreen.tsx
/**
 * @fileoverview Select Child Grade Screen for Parent Onboarding
 * @description This screen allows a parent user to select the grade level
 * of their child(ren) within the school.
 */
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function SelectChildGradeScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Your Child's Grade</Text>
      <Text style={styles.description}>
        Please select the current grade level of your child(ren) at the school.
      </Text>
      {/* Placeholder for grade selection input */}
      <View style={styles.placeholderBox}>
        <Text style={styles.placeholderText}>[Grade Selection Dropdown/Input Here]</Text>
      </View>
      <Button
        title="Next: Share Details (Optional)"
        onPress={() => navigation.navigate('ShareDetails')}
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
    height: 100,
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

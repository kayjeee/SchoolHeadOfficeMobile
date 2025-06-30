// screens/parent/onboarding/ShareDetailsScreen.tsx
/**
 * @fileoverview Share Details Screen for Parent Onboarding (Optional)
 * @description This optional screen allows a parent user to enter additional details
 * and share the application on social media platforms.
 */
import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native'; // Import Alert
import { useNavigation } from '@react-navigation/native';

export default function ShareDetailsScreen() {
  const navigation = useNavigation();

  const handleCompleteOnboarding = () => {
    // Logic to finalize onboarding for the parent
    Alert.alert(
      "Onboarding Complete!",
      "Thank you for completing the parent onboarding process. You can now explore the app!",
      [{ text: "OK", onPress: () => console.log("Parent Onboarding Complete!") }]
    );
    // You might navigate to the main parent dashboard or home screen here
    // For example: navigation.navigate('ParentDashboard');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Share Your Experience (Optional)</Text>
      <Text style={styles.description}>
        You can optionally provide more details about yourself and share our page
        on Facebook or TikTok to help us reach more parents!
      </Text>
      {/* Placeholder for additional details form */}
      <View style={styles.placeholderBox}>
        <Text style={styles.placeholderText}>[Optional Details Form / Social Share Buttons Here]</Text>
      </View>
      <Button
        title="Complete Onboarding"
        onPress={handleCompleteOnboarding}
        color="#28a745" // Example success button color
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
    height: 180,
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

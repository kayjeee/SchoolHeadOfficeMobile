// screens/guest/onboarding/GuestDetailsScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function GuestDetailsScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, Guest!</Text>
      <Text>Please enter your details to continue.</Text>
      <Button title="Next: Share Page (Optional)" onPress={() => navigation.navigate('GuestSharePage')} />
    </View>
  );
}

// screens/guest/onboarding/GuestSharePageScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function GuestSharePageScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Share Our Page (Optional)</Text>
      <Text>Help us spread the word! Share our page on Facebook or TikTok.</Text>
      <Button title="Complete Guest Onboarding" onPress={() => { /* Logic to finalize onboarding */ alert('Guest Onboarding Complete!'); }} />
      <Button title="Back" onPress={() => navigation.goBack()} />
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
    marginBottom: 20,
    textAlign: 'center',
  },
});

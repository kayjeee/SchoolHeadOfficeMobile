// screens/parent/onboarding/SelectSchoolScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function SelectSchoolScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Your Child's School</Text>
      <Text>This screen will allow parents to search for and select a school.</Text>
      <Button title="Next: Request Access" onPress={() => navigation.navigate('RequestAccess')} />
    </View>
  );
}

// screens/parent/onboarding/RequestAccessScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function RequestAccessScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request School Access</Text>
      <Text>Here, parents will formally request access to the selected school.</Text>
      <Button title="Next: Swear Honesty" onPress={() => navigation.navigate('SwearHonesty')} />
      <Button title="Back" onPress={() => navigation.goBack()} />
    </View>
  );
}

// screens/parent/onboarding/SwearHonestyScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function SwearHonestyScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Declaration of Honesty</Text>
      <Text>Parents will confirm their identity and honesty here.</Text>
      <Button title="Next: Select Child's Grade" onPress={() => navigation.navigate('SelectChildGrade')} />
      <Button title="Back" onPress={() => navigation.goBack()} />
    </View>
  );
}

// screens/parent/onboarding/SelectChildGradeScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function SelectChildGradeScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Your Child's Grade</Text>
      <Text>Parents will choose the grade their child is in.</Text>
      <Button title="Next: Share Details (Optional)" onPress={() => navigation.navigate('ShareDetails')} />
      <Button title="Back" onPress={() => navigation.goBack()} />
    </View>
  );
}

// screens/parent/onboarding/ShareDetailsScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function ShareDetailsScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Share Your Experience (Optional)</Text>
      <Text>Parents can enter additional details and share the app on social media.</Text>
      <Button title="Complete Onboarding" onPress={() => { /* Logic to finalize onboarding */ alert('Parent Onboarding Complete!'); }} />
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

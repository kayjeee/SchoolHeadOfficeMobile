// screens/admin/onboarding/CreateSchoolAccountScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Auth0Provider, useAuth0 } from 'react-native-auth0';
import { AdminOnboardingStackParamList } from '../../navigation/AdminOnboardingNavigator';

type CreateSchoolAccountScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, 'CreateSchoolAccount'>;
};

const CreateSchoolAccountScreen: React.FC<CreateSchoolAccountScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [isValid, setIsValid] = useState(true);
  const { authorize } = useAuth0();

  const validateInputs = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = emailRegex.test(email) && schoolName.trim().length > 2;
    setIsValid(valid);
    return valid;
  };

  const handleContinue = () => {
    if (validateInputs()) {
      navigation.navigate('SchoolProfile');
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await authorize({ scope: 'openid profile email' });
      // Handle successful authentication
      navigation.navigate('SchoolProfile');
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create School Account</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>School Name</Text>
        <TextInput
          style={[styles.input, !isValid && styles.inputError]}
          placeholder="Enter school name"
          value={schoolName}
          onChangeText={setSchoolName}
          autoCapitalize="words"
        />
      </View>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={[styles.input, !isValid && styles.inputError]}
          placeholder="Enter school email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>
      
      {!isValid && (
        <Text style={styles.errorText}>Please enter valid school name and email</Text>
      )}
      
      <TouchableOpacity style={styles.primaryButton} onPress={handleContinue}>
        <Text style={styles.buttonText}>Create Account</Text>
      </TouchableOpacity>
      
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.dividerLine} />
      </View>
      
      <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn}>
        <Image 
          source={require('../../../assets/google-icon.png')} 
          style={styles.googleIcon} 
        />
        <Text style={styles.googleButtonText}>Sign in with Google</Text>
      </TouchableOpacity>
      
      <Text style={styles.footerText}>
        By signing up, you agree to our Terms of Service and Privacy Policy
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 32,
    color: '#1C1C1E',
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#1C1C1E',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5EA',
  },
  dividerText: {
    paddingHorizontal: 12,
    color: '#8E8E93',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  googleIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  footerText: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 12,
    marginTop: 16,
  },
});

export default CreateSchoolAccountScreen;

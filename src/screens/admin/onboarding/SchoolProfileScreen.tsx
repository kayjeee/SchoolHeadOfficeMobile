import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import ImagePicker from 'react-native-image-crop-picker';
import { StackNavigationProp } from '@react-navigation/stack';
import { ProgressBar } from 'react-native-paper'; // Use your own progress bar if different
import type { AdminOnboardingStackParamList } from '../../../navigation/types';

/**
 * Validation schema for the school profile form.
 * Defines required fields and basic formats.
 */
const schoolProfileSchema = Yup.object().shape({
  schoolName: Yup.string().required('School name is required'),
  schoolEmail: Yup.string().email('Invalid email').required('Email is required'),
  schoolPhone: Yup.string().required('Phone number is required'),
  schoolAddress: Yup.string().required('Address is required'),
});

/**
 * Props for SchoolProfileScreen, expects navigation from stack.
 */
type Props = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, 'SchoolProfile'>;
};

/**
 * SchoolProfileScreen component
 * Allows school admin to input and submit school profile details
 * Includes image upload and onboarding navigation flow.
 */
const SchoolProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  /**
   * Handles image upload using react-native-image-crop-picker.
   */
  const handleImageUpload = () => {
    console.log('[ImageUpload] Launching picker...');
    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: true,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
      mediaType: 'photo',
    })
      .then(image => {
        console.log('[ImageUpload] Image selected:', image.path);
        setLogoUri(image.path);
      })
      .catch(error => {
        console.warn('[ImageUpload] Picker error:', error.message);
      });
  };

  /**
   * Form submission handler.
   * @param values Form values
   */
  const handleFormSubmit = (values: any) => {
    console.log('[Submit] Form submitted with values:', values);
    console.log('[Submit] Logo URI:', logoUri);
    Alert.alert('Success', 'School profile saved!');
    navigation.navigate('CreateAdminMembers');
  };

  /**
   * Navigates to the next screen.
   */
  const handleContinue = () => {
    console.log('[Navigation] Continue pressed');
    navigation.navigate('CreateAdminMembers');
  };

  /**
   * Triggers skip confirmation modal.
   */
  const handleSkip = () => {
    console.log('[Navigation] Skip requested');
    setShowSkipConfirm(true);
  };

  /**
   * Confirms skip and proceeds to next relevant screen.
   */
  const confirmSkip = () => {
    console.log('[Navigation] Skip confirmed');
    setShowSkipConfirm(false);
    navigation.navigate('DashboardTour');
  };

  /**
   * Cancels the skip action.
   */
  const cancelSkip = () => {
    console.log('[Navigation] Skip cancelled');
    setShowSkipConfirm(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Set Up School Profile</Text>

      {/* Logo Upload */}
      <TouchableOpacity
        onPress={handleImageUpload}
        style={styles.logoContainer}
        accessibilityRole="button"
        accessibilityLabel="Upload school logo"
      >
        {logoUri ? (
          <Image source={{ uri: logoUri }} style={styles.logo} />
        ) : (
          <Text style={styles.uploadText}>Tap to upload logo</Text>
        )}
      </TouchableOpacity>

      {/* Formik Form */}
      <Formik
        initialValues={{
          schoolName: '',
          schoolEmail: '',
          schoolPhone: '',
          schoolAddress: '',
        }}
        validationSchema={schoolProfileSchema}
        onSubmit={handleFormSubmit}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
          <>
            <TextInput
              style={styles.input}
              placeholder="School Name"
              onChangeText={handleChange('schoolName')}
              onBlur={handleBlur('schoolName')}
              value={values.schoolName}
            />
            {touched.schoolName && errors.schoolName && (
              <Text style={styles.error}>{errors.schoolName}</Text>
            )}

            <TextInput
              style={styles.input}
              placeholder="School Email"
              onChangeText={handleChange('schoolEmail')}
              onBlur={handleBlur('schoolEmail')}
              value={values.schoolEmail}
              keyboardType="email-address"
            />
            {touched.schoolEmail && errors.schoolEmail && (
              <Text style={styles.error}>{errors.schoolEmail}</Text>
            )}

            <TextInput
              style={styles.input}
              placeholder="School Phone"
              onChangeText={handleChange('schoolPhone')}
              onBlur={handleBlur('schoolPhone')}
              value={values.schoolPhone}
              keyboardType="phone-pad"
            />
            {touched.schoolPhone && errors.schoolPhone && (
              <Text style={styles.error}>{errors.schoolPhone}</Text>
            )}

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="School Address"
              onChangeText={handleChange('schoolAddress')}
              onBlur={handleBlur('schoolAddress')}
              value={values.schoolAddress}
              multiline
              numberOfLines={3}
            />
            {touched.schoolAddress && errors.schoolAddress && (
              <Text style={styles.error}>{errors.schoolAddress}</Text>
            )}

            {/* Footer Navigation Buttons */}
            <View style={styles.footer}>
              <ProgressBar progress={0.25} color="#007AFF" />
              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.secondaryButton} onPress={handleSkip}>
                  <Text style={{ color: '#007AFF' }}>Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit as any}>
                  <Text style={{ color: '#fff' }}>Continue</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
      </Formik>

      {/* Skip Confirmation Modal */}
      {showSkipConfirm && (
        <View style={styles.confirmationModal}>
          <Text style={styles.confirmTitle}>Skip Onboarding?</Text>
          <Text style={styles.confirmText}>
            You can complete setup later, but some features may be limited.
          </Text>
          <View style={styles.confirmButtons}>
            <Button title="Cancel" onPress={cancelSkip} />
            <Button title="Skip" onPress={confirmSkip} />
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default SchoolProfileScreen;

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    color: '#333',
  },
  logoContainer: {
    alignSelf: 'center',
    marginBottom: 20,
    backgroundColor: '#f0f0f0',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  uploadText: {
    color: '#666',
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 80,
  },
  error: {
    color: 'red',
    marginBottom: 8,
    fontSize: 13,
  },
  footer: {
    marginTop: 40,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  confirmationModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  confirmText: {
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 30,
  },
  confirmButtons: {
    flexDirection: 'row',
    width: '60%',
    justifyContent: 'space-between',
  },
});

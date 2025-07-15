// src/components/molecules/LogoUploader/LogoUploader.js
import React from 'react';
import { TouchableOpacity, Image, Text, StyleSheet } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker'; // Assuming react-native-image-crop-picker is installed

/**
 * @typedef {object} LogoUploaderProps
 * @property {string | null} logoUri - The URI of the currently selected logo image.
 * @property {function(string | null): void} onLogoChange - Callback function when the logo URI changes.
 * @property {object} [style] - Optional style object for the container.
 */

/**
 * A component for uploading and displaying a school logo.
 * Uses `react-native-image-crop-picker` for image selection.
 *
 * @component
 * @param {LogoUploaderProps} props - The component's properties.
 * @example
 * <LogoUploader logoUri={selectedLogo} onLogoChange={setLogoUri} />
 */
const LogoUploader = ({ logoUri, onLogoChange, style }) => {
  /**
   * Handles image upload using react-native-image-crop-picker.
   */
  const handleImageUpload = () => {

    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: true,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
      mediaType: 'photo',
    })
      .then(image => {
     
        onLogoChange(image.path);
      })
      .catch(error => {
      
        // User cancelled, or other error. No need to show an alert, just log.
      });
  };

  return (
    <TouchableOpacity
      onPress={handleImageUpload}
      style={[styles.logoContainer, style]}
      accessibilityRole="button"
      accessibilityLabel="Upload school logo"
    >
      {logoUri ? (
        <Image source={{ uri: logoUri }} style={styles.logo} />
      ) : (
        <Text style={styles.uploadText}>Tap to upload logo</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  logoContainer: {
    alignSelf: 'center',
    marginBottom: 20,
    backgroundColor: '#f0f0f0',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden', // Ensure image respects border radius
  },
  logo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  uploadText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default LogoUploader;

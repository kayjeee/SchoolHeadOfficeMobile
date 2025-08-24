// src/screens/admin/onboarding/SchoolProfileScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Formik } from "formik";
import * as Yup from "yup";
import ImagePicker from "react-native-image-crop-picker";
import { StackNavigationProp } from "@react-navigation/stack";
import { ProgressBar } from "react-native-paper";
import type { AdminOnboardingStackParamList } from "../../../navigation/types";

// Services
import { useUserSchools, useUpdateSchoolProfile } from "../../../services/schoolService";
import { useQuery } from "@apollo/client";
import { GET_USER_SCHOOLS } from "../../../services/schoolService";
import { nasaLog } from "../../../../auth/nasaLogger";
import { SchoolProfileFormData } from "../../../types/School";
import { useAuth } from "../../../../auth/AuthContext"; // Import auth context

type Props = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, "SchoolProfile">;
};

const schoolProfileSchema = Yup.object().shape({
  schoolName: Yup.string().required("School name is required"),
  schoolEmail: Yup.string().email("Invalid email").required("Email is required"),
  schoolPhone: Yup.string().required("Phone number is required"),
  schoolAddress: Yup.string().required("Address is required"),
});



const SchoolProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get the real Auth0 ID from auth context
  const { user } = useAuth();
  const auth0Id = user?.auth0_id;

  nasaLog("DEBUG", "SchoolProfileScreen", "Auth context data:", {
    hasUser: !!user,
    auth0Id: auth0Id,
    userId: user?._id,
    userEmail: user?.email,
  });

  const { schools, loading, error } = useUserSchools(auth0Id || "");
  const { updateSchoolProfile } = useUpdateSchoolProfile();

  // Make sure you're accessing the correct properties
  const school = schools?.[0] ?? null;

  useEffect(() => {
    if (school) {
      setSelectedSchoolId(school._id);  // Use _id instead of id
      setLogoUri(school.logoUri ?? null);
      
      // Debug log to see what fields are available - using updated field names
      nasaLog("DEBUG", "SchoolProfileScreen", `Loaded school data:`, {
        schoolId: school._id,
        schoolName: school.schoolName,
        email: school.email,
        phone: school.phone, 
        address: school.address,
        logoUri: school.logoUri,
        created_at: school.created_at, // Updated field name
        updated_at: school.updated_at, // Updated field name
        allFields: school // Log the entire school object
      });
    }
  }, [school]);

  useEffect(() => {
    // Debug logging for GraphQL response/errors
    if (error) {
      nasaLog("ERROR", "SchoolProfileScreen", "GraphQL Error:", {
        message: error.message,
        // Add any other error details you need
      });
    }
    if (schools) {
      nasaLog("DEBUG", "SchoolProfileScreen", "GraphQL Response:", { schools });
      
      // Log timestamp fields for each school if they exist
      schools.forEach((s, index) => {
        if (s.created_at || s.updated_at) {
          nasaLog("DEBUG", "SchoolProfileScreen", `School ${index} timestamps:`, {
            schoolId: s._id,
            created_at: s.created_at,
            updated_at: s.updated_at,
          });
        }
      });
    }
  }, [schools, error]);

  const handleImageUpload = () => {
    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: true,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
      mediaType: "photo",
    })
      .then((image) => {
        nasaLog("DEBUG", "SchoolProfileScreen", `Image selected: ${image.path}`);
        setLogoUri(image.path);
      })
      .catch((err) => {
        if (err.code !== "E_PICKER_CANCELLED") {
          nasaLog("ERROR", "SchoolProfileScreen", `Image picker error: ${err.message}`);
          Alert.alert("Image Upload Failed", "Please try again.");
        }
      });
  };

  const handleFormSubmit = async (values: SchoolProfileFormData) => {
    if (!selectedSchoolId) {
      Alert.alert("Error", "No school found to update.");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updateSchoolProfile({
        id: selectedSchoolId,
        name: values.schoolName,
        email: values.schoolEmail,
        phone: values.schoolPhone,
        address: values.schoolAddress,
        logoUri,
      });

      nasaLog("SUCCESS", "SchoolProfileScreen", `School updated: ${updated._id}`, {
        updatedAt: updated.updated_at, // Log with updated field name
        createdAt: updated.created_at, // Log with updated field name
      });
      Alert.alert("Success", "School profile updated successfully!");
      navigation.navigate("CreateGrades");
    } catch (err: any) {
      nasaLog("ERROR", "SchoolProfileScreen", `Failed to update school: ${err.message}`);
      Alert.alert("Update Failed", err.message || "Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle case where user is not authenticated
  if (!user || !auth0Id) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "red" }}>Authentication required.</Text>
        <Text style={{ color: "gray", marginTop: 10 }}>
          Please log in to access your school profile.
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Loading school profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "red" }}>Failed to load school: {error.message}</Text>
        <Text style={{ color: "gray", marginTop: 10 }}>
          Please check your internet connection and try again.
        </Text>
      </View>
    );
  }

  if (!school) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "orange" }}>No school data found.</Text>
        <Text style={{ color: "gray", marginTop: 10 }}>
          You may need to create a school first or contact support.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Edit School Profile</Text>

      {/* Display school metadata if available */}
      {(school.created_at || school.updated_at) && (
        <View style={styles.metadataContainer}>
          {school.created_at && (
            <Text style={styles.metadataText}>
              Created: {new Date(school.created_at).toLocaleDateString()}
            </Text>
          )}
          {school.updated_at && (
            <Text style={styles.metadataText}>
              Updated: {new Date(school.updated_at).toLocaleDateString()}
            </Text>
          )}
        </View>
      )}

      <TouchableOpacity onPress={handleImageUpload} style={styles.logoContainer}>
        {logoUri ? <Image source={{ uri: logoUri }} style={styles.logo} /> : <Text>Tap to upload logo</Text>}
      </TouchableOpacity>

      <Formik
        enableReinitialize
        initialValues={{
          schoolName: school?.schoolName ?? "",
          schoolEmail: school?.email ?? "",        // school.email not school.schoolEmail
          schoolPhone: school?.phone ?? "",        // school.phone not school.schoolPhone  
          schoolAddress: school?.address ?? "",    // school.address not school.schoolAddress
        }}
        validationSchema={schoolProfileSchema}
        onSubmit={handleFormSubmit}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
          <>
            <TextInput
              style={styles.input}
              placeholder="School Name"
              value={values.schoolName}
              onChangeText={handleChange("schoolName")}
              onBlur={handleBlur("schoolName")}
            />
            {touched.schoolName && errors.schoolName && <Text style={styles.error}>{errors.schoolName}</Text>}

            <TextInput
              style={styles.input}
              placeholder="School Email"
              value={values.schoolEmail}
              onChangeText={handleChange("schoolEmail")}
              onBlur={handleBlur("schoolEmail")}
              keyboardType="email-address"
            />
            {touched.schoolEmail && errors.schoolEmail && <Text style={styles.error}>{errors.schoolEmail}</Text>}

            <TextInput
              style={styles.input}
              placeholder="School Phone"
              value={values.schoolPhone}
              onChangeText={handleChange("schoolPhone")}
              onBlur={handleBlur("schoolPhone")}
              keyboardType="phone-pad"
            />
            {touched.schoolPhone && errors.schoolPhone && <Text style={styles.error}>{errors.schoolPhone}</Text>}

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="School Address"
              value={values.schoolAddress}
              onChangeText={handleChange("schoolAddress")}
              onBlur={handleBlur("schoolAddress")}
              multiline
              numberOfLines={3}
            />
            {touched.schoolAddress && errors.schoolAddress && <Text style={styles.error}>{errors.schoolAddress}</Text>}

            <View style={styles.footer}>
              <ProgressBar progress={0.5} color="#007AFF" />
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
                  onPress={handleSubmit as any}
                  disabled={isSubmitting}
                >
                  <Text style={{ color: "#fff" }}>
                    {isSubmitting ? "Updating..." : "Continue"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
      </Formik>
    </ScrollView>
  );
};

export default SchoolProfileScreen;

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: "#fff", flexGrow: 1 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16, color: "#333" },
  metadataContainer: {
    backgroundColor: "#f8f8f8",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  metadataText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  logoContainer: {
    alignSelf: "center",
    marginBottom: 20,
    backgroundColor: "#f0f0f0",
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: { width: 120, height: 120, borderRadius: 60 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  textArea: { height: 80 },
  error: { color: "red", marginBottom: 8, fontSize: 13 },
  footer: { marginTop: 40 },
  buttonRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 20 },
  primaryButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
  disabledButton: { backgroundColor: "#A0A0A0" },
});
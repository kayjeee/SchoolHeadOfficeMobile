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
  schoolName: Yup.string()
    .min(2, "School name must be at least 2 characters")
    .max(100, "School name must be less than 100 characters")
    .required("School name is required"),
  schoolEmail: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  schoolPhone: Yup.string()
    .matches(/^\+?[\d\s\-\(\)]{10,}$/, "Invalid phone number format")
    .required("Phone number is required"),
  schoolAddress: Yup.string()
    .min(5, "Address must be at least 5 characters")
    .max(200, "Address must be less than 200 characters")
    .required("Address is required"),
});

const SchoolProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Get the real Auth0 ID from auth context
  const { user } = useAuth();
  const auth0Id = user?.auth0_id;

  nasaLog("DEBUG", "SchoolProfileScreen", "Component initialized", {
    hasUser: !!user,
    auth0Id: auth0Id,
    userId: user?._id,
    userEmail: user?.email,
  });

  const { schools, loading, error, refetch, hasData } = useUserSchools(auth0Id || "");
  const { updateSchoolProfile, loading: updateLoading, error: updateError, isSuccess } = useUpdateSchoolProfile();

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
        created_at: school.created_at,
        updated_at: school.updated_at,
        allFields: school
      });
    }
  }, [school]);

  useEffect(() => {
    // Debug logging for GraphQL response/errors
    if (error) {
      nasaLog("ERROR", "SchoolProfileScreen", "GraphQL Error:", {
        message: typeof error === 'string' ? error : error.message,
        hasSchools: !!schools,
        schoolCount: schools?.length || 0,
      });
    }
    if (schools) {
      nasaLog("DEBUG", "SchoolProfileScreen", "GraphQL Response:", { 
        schoolCount: schools.length,
        firstSchoolId: schools[0]?._id,
      });
      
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
    nasaLog("DEBUG", "SchoolProfileScreen", "Image upload initiated");
    
    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: true,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
      mediaType: "photo",
    })
      .then((image) => {
        nasaLog("DEBUG", "SchoolProfileScreen", `Image selected successfully`, {
          path: image.path,
          size: image.size,
          mime: image.mime,
        });
        setLogoUri(image.path);
      })
      .catch((err) => {
        if (err.code !== "E_PICKER_CANCELLED") {
          nasaLog("ERROR", "SchoolProfileScreen", `Image picker error: ${err.message}`, {
            errorCode: err.code,
            fullError: JSON.stringify(err),
          });
          Alert.alert(
            "Image Upload Failed", 
            "Unable to select image. Please check app permissions and try again.",
            [
              { text: "OK" },
              { text: "Retry", onPress: handleImageUpload }
            ]
          );
        } else {
          nasaLog("DEBUG", "SchoolProfileScreen", "Image picker cancelled by user");
        }
      });
  };

  const validateFormData = (values: SchoolProfileFormData): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!values.schoolName?.trim()) {
      errors.push("School name is required");
    } else if (values.schoolName.trim().length < 2) {
      errors.push("School name must be at least 2 characters");
    }

    if (!values.schoolEmail?.trim()) {
      errors.push("Email is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.schoolEmail)) {
      errors.push("Invalid email format");
    }

    if (!values.schoolPhone?.trim()) {
      errors.push("Phone number is required");
    }

    if (!values.schoolAddress?.trim()) {
      errors.push("Address is required");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const handleFormSubmit = async (values: SchoolProfileFormData) => {
    nasaLog("INFO", "SchoolProfileScreen", "Form submission initiated", {
      schoolId: selectedSchoolId,
      hasLogoUri: !!logoUri,
      formFields: Object.keys(values),
    });

    if (!selectedSchoolId) {
      nasaLog("ERROR", "SchoolProfileScreen", "No school ID available for update");
      Alert.alert("Error", "No school found to update. Please try refreshing the page.");
      return;
    }

    // Client-side validation
    const validation = validateFormData(values);
    if (!validation.isValid) {
      nasaLog("WARN", "SchoolProfileScreen", "Form validation failed", {
        errors: validation.errors,
      });
      Alert.alert("Validation Error", validation.errors.join('\n'));
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Prepare update data, converting empty strings to null for better backend handling
      const updateData = {
        id: selectedSchoolId,
        schoolName: values.schoolName.trim() || null,
        email: values.schoolEmail.trim() || null,
        phone: values.schoolPhone.trim() || null,
        address: values.schoolAddress.trim() || null,
        logoUri: logoUri || null,
      };

      nasaLog("DEBUG", "SchoolProfileScreen", "Calling updateSchoolProfile", {
        schoolId: selectedSchoolId,
        updateData,
      });

      const updated = await updateSchoolProfile(updateData);

      // Enhanced validation of the response
      if (!updated) {
        throw new Error("School update failed - no response received from server");
      }

      if (!updated._id) {
        throw new Error("School update failed - invalid response data");
      }

      if (updated._id !== selectedSchoolId) {
        nasaLog("WARN", "SchoolProfileScreen", "Response school ID doesn't match request", {
          requestId: selectedSchoolId,
          responseId: updated._id,
        });
      }

      nasaLog("SUCCESS", "SchoolProfileScreen", `School profile updated successfully`, {
        schoolId: updated._id,
        schoolName: updated.schoolName,
        updatedAt: updated.updated_at,
        createdAt: updated.created_at,
      });

      // Reset retry counter on success
      setRetryCount(0);

      Alert.alert(
        "Success", 
        "School profile updated successfully!",
        [
          {
            text: "Continue",
            onPress: () => {
              nasaLog("DEBUG", "SchoolProfileScreen", "Navigating to CreateGrades");
              navigation.navigate("CreateGrades");
            }
          }
        ]
      );

    } catch (err: any) {
      const errorMessage = err.message || "An unexpected error occurred";
      
      nasaLog("ERROR", "SchoolProfileScreen", `School update failed: ${errorMessage}`, {
        schoolId: selectedSchoolId,
        retryCount,
        errorType: err.constructor?.name,
        fullError: JSON.stringify(err, Object.getOwnPropertyNames(err)),
      });

      // Enhanced error handling with retry options
      if (errorMessage.includes("network") || errorMessage.includes("timeout")) {
        Alert.alert(
          "Network Error", 
          "Unable to connect to server. Please check your internet connection.",
          [
            { text: "Cancel" },
            { 
              text: "Retry", 
              onPress: () => {
                setRetryCount(prev => prev + 1);
                handleFormSubmit(values);
              }
            }
          ]
        );
      } else if (errorMessage.includes("validation") || errorMessage.includes("Validation")) {
        Alert.alert("Validation Error", errorMessage);
      } else if (errorMessage.includes("not found")) {
        Alert.alert(
          "School Not Found", 
          "The school could not be found. Please try refreshing the page.",
          [
            { text: "Cancel" },
            { 
              text: "Refresh", 
              onPress: async () => {
                try {
                  await refetch();
                } catch (refetchError) {
                  nasaLog("ERROR", "SchoolProfileScreen", "Refetch failed", { refetchError });
                }
              }
            }
          ]
        );
      } else {
        Alert.alert(
          "Update Failed", 
          `${errorMessage}\n\nPlease try again or contact support if the problem persists.`,
          [
            { text: "Cancel" },
            { 
              text: "Try Again", 
              onPress: () => {
                setRetryCount(prev => prev + 1);
                handleFormSubmit(values);
              }
            }
          ]
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enhanced retry mechanism for initial data loading
  const handleRetryDataLoad = async () => {
    nasaLog("DEBUG", "SchoolProfileScreen", "Retrying data load");
    try {
      await refetch();
      setRetryCount(0);
    } catch (err) {
      nasaLog("ERROR", "SchoolProfileScreen", "Data load retry failed", { err });
      setRetryCount(prev => prev + 1);
    }
  };

  // Handle case where user is not authenticated
  if (!user || !auth0Id) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Authentication Required</Text>
          <Text style={styles.errorMessage}>
            Please log in to access your school profile.
          </Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centeredContainer]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading school profile...</Text>
        {retryCount > 0 && (
          <Text style={styles.retryText}>Retry attempt: {retryCount}</Text>
        )}
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Failed to Load School</Text>
          <Text style={styles.errorMessage}>
            {typeof error === 'string' ? error : "Unable to load school data"}
          </Text>
          <Text style={styles.errorSubMessage}>
            Please check your internet connection and try again.
          </Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={handleRetryDataLoad}
            disabled={loading}
          >
            <Text style={styles.retryButtonText}>
              {loading ? "Retrying..." : "Try Again"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!school && hasData === false) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>No School Data Found</Text>
          <Text style={styles.errorMessage}>
            You may need to create a school first or contact support.
          </Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={handleRetryDataLoad}
          >
            <Text style={styles.retryButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Edit School Profile</Text>

      {/* Display school metadata if available */}
      {(school?.created_at || school?.updated_at) && (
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
        {logoUri ? (
          <Image source={{ uri: logoUri }} style={styles.logo} />
        ) : (
          <View style={styles.logoPlaceholder}>
            <Text style={styles.logoPlaceholderText}>Tap to upload logo</Text>
          </View>
        )}
      </TouchableOpacity>

      <Formik
        enableReinitialize
        initialValues={{
          schoolName: school?.schoolName ?? "",
          schoolEmail: school?.email ?? "",
          schoolPhone: school?.phone ?? "",
          schoolAddress: school?.address ?? "",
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
              editable={!isSubmitting}
            />
            {touched.schoolName && errors.schoolName && <Text style={styles.error}>{errors.schoolName}</Text>}

            <TextInput
              style={styles.input}
              placeholder="School Email"
              value={values.schoolEmail}
              onChangeText={handleChange("schoolEmail")}
              onBlur={handleBlur("schoolEmail")}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isSubmitting}
            />
            {touched.schoolEmail && errors.schoolEmail && <Text style={styles.error}>{errors.schoolEmail}</Text>}

            <TextInput
              style={styles.input}
              placeholder="School Phone"
              value={values.schoolPhone}
              onChangeText={handleChange("schoolPhone")}
              onBlur={handleBlur("schoolPhone")}
              keyboardType="phone-pad"
              editable={!isSubmitting}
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
              editable={!isSubmitting}
            />
            {touched.schoolAddress && errors.schoolAddress && <Text style={styles.error}>{errors.schoolAddress}</Text>}

            <View style={styles.footer}>
              <ProgressBar progress={0.5} color="#007AFF" />
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[
                    styles.primaryButton, 
                    (isSubmitting || updateLoading) && styles.disabledButton
                  ]}
                  onPress={handleSubmit as any}
                  disabled={isSubmitting || updateLoading}
                >
                  {(isSubmitting || updateLoading) ? (
                    <View style={styles.loadingButtonContent}>
                      <ActivityIndicator size="small" color="#fff" />
                      <Text style={styles.buttonText}>Updating...</Text>
                    </View>
                  ) : (
                    <Text style={styles.buttonText}>Continue</Text>
                  )}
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
  centeredContainer: { justifyContent: "center", alignItems: "center" },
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
  logoPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  logoPlaceholderText: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
  },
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
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  loadingButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingText: { marginTop: 10, color: "#666" },
  retryText: { marginTop: 5, color: "#666", fontSize: 12 },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#e74c3c",
    marginBottom: 10,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 16,
    color: "#e74c3c",
    marginBottom: 8,
    textAlign: "center",
  },
  errorSubMessage: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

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
import {
  useUserSchools,
  useUpdateSchoolProfile,
} from "../../../services/schoolService";
import { nasaLog } from "../../../../auth/nasaLogger";
import { SchoolProfileFormData } from "../../../types/School";
import { useAuth } from "../../../../auth/AuthContext";

type Props = {
  navigation: StackNavigationProp<
    AdminOnboardingStackParamList,
    "SchoolProfile"
  >;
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

  // Auth0 ID from auth context
  const { user } = useAuth();
  const auth0Id = user?.auth0_id;

  nasaLog("DEBUG", "SchoolProfileScreen", "Component initialized", {
    hasUser: !!user,
    auth0Id: auth0Id,
    userId: user?._id,
    userEmail: user?.email,
  });

  const { schools, loading, error, refetch, hasData } = useUserSchools(
    auth0Id || ""
  );
  const { updateSchoolProfile, loading: updateLoading } =
    useUpdateSchoolProfile();

  const school = schools?.[0] ?? null;

  useEffect(() => {
    if (school) {
      setSelectedSchoolId(school._id);
      setLogoUri(school.logoUri ?? null);

      nasaLog("DEBUG", "SchoolProfileScreen", `Loaded school data:`, {
        schoolId: school._id,
        schoolName: school.schoolName,
        email: school.email,
        phone: school.phone,
        address: school.address,
        logoUri: school.logoUri,
        created_at: school.created_at,
        updated_at: school.updated_at,
        allFields: school,
      });
    }
  }, [school]);

  useEffect(() => {
    if (error) {
      nasaLog("ERROR", "SchoolProfileScreen", "GraphQL Error:", {
        message: typeof error === "string" ? error : error.message,
        hasSchools: !!schools,
        schoolCount: schools?.length || 0,
      });
    }
    if (schools) {
      nasaLog("DEBUG", "SchoolProfileScreen", "GraphQL Response:", {
        schoolCount: schools.length,
        firstSchoolId: schools[0]?._id,
      });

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
          nasaLog(
            "ERROR",
            "SchoolProfileScreen",
            `Image picker error: ${err.message}`,
            {
              errorCode: err.code,
              fullError: JSON.stringify(err),
            }
          );
          Alert.alert("Image Upload Failed", "Unable to select image.", [
            { text: "OK" },
            { text: "Retry", onPress: handleImageUpload },
          ]);
        } else {
          nasaLog("DEBUG", "SchoolProfileScreen", "Image picker cancelled");
        }
      });
  };

  const handleFormSubmit = async (values: SchoolProfileFormData) => {
    nasaLog("INFO", "SchoolProfileScreen", "Form submission initiated", {
      schoolId: selectedSchoolId,
      hasLogoUri: !!logoUri,
      formFields: Object.keys(values),
    });

    if (!selectedSchoolId) {
      Alert.alert("Error", "No school found to update.");
      return;
    }

    setIsSubmitting(true);

    try {
      const updateData = {
        id: selectedSchoolId,
        schoolName: values.schoolName.trim(),
        email: values.schoolEmail.trim(),
        phone: values.schoolPhone.trim(),
        address: values.schoolAddress.trim(),
        logoUri: logoUri || null,
      };

      const updated = await updateSchoolProfile(updateData);

      if (!updated?._id) {
        throw new Error("Invalid server response");
      }

      nasaLog("SUCCESS", "SchoolProfileScreen", `School updated successfully`, {
        schoolId: updated._id,
      });

      setRetryCount(0);

      Alert.alert("Success", "School profile updated!", [
        {
          text: "Continue",
          onPress: () =>
            navigation.navigate("CreateAdminMembers", {
              schoolId: selectedSchoolId,
            }),
        },
      ]);
    } catch (err: any) {
      nasaLog("ERROR", "SchoolProfileScreen", "Update failed", {
        schoolId: selectedSchoolId,
        error: err.message,
      });
      Alert.alert("Update Failed", err.message || "Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryDataLoad = async () => {
    try {
      await refetch();
      setRetryCount(0);
    } catch {
      setRetryCount((prev) => prev + 1);
    }
  };

  if (!user || !auth0Id) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Authentication Required</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centeredContainer]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading school profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Failed to Load School</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetryDataLoad}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!school && hasData === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>No School Data Found</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetryDataLoad}>
          <Text style={styles.retryButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Edit School Profile</Text>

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
            {touched.schoolName && errors.schoolName && (
              <Text style={styles.error}>{errors.schoolName}</Text>
            )}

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
            {touched.schoolEmail && errors.schoolEmail && (
              <Text style={styles.error}>{errors.schoolEmail}</Text>
            )}

            <TextInput
              style={styles.input}
              placeholder="School Phone"
              value={values.schoolPhone}
              onChangeText={handleChange("schoolPhone")}
              onBlur={handleBlur("schoolPhone")}
              keyboardType="phone-pad"
              editable={!isSubmitting}
            />
            {touched.schoolPhone && errors.schoolPhone && (
              <Text style={styles.error}>{errors.schoolPhone}</Text>
            )}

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
            {touched.schoolAddress && errors.schoolAddress && (
              <Text style={styles.error}>{errors.schoolAddress}</Text>
            )}

            <View style={styles.footer}>
              <ProgressBar progress={0.5} color="#007AFF" />
              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  (isSubmitting || updateLoading) && styles.disabledButton,
                ]}
                onPress={handleSubmit as any}
                disabled={isSubmitting || updateLoading}
              >
                {isSubmitting || updateLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Continue</Text>
                )}
              </TouchableOpacity>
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
  logoPlaceholder: { justifyContent: "center", alignItems: "center" },
  logoPlaceholderText: { color: "#666", fontSize: 14 },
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
  primaryButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  disabledButton: { backgroundColor: "#A0A0A0" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  loadingText: { marginTop: 10, color: "#666" },
  errorTitle: { fontSize: 18, fontWeight: "600", color: "#e74c3c" },
  retryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  retryButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

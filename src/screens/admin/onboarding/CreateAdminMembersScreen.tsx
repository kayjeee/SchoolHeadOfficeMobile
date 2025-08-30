// screens/admin/onboarding/CreateAdminMembersScreen.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useQuery, gql } from "@apollo/client";
import Icon from "react-native-vector-icons/MaterialIcons";

// Navigation
import { AdminOnboardingStackParamList } from "../../../navigation/AdminOnboardingNavigator";

// Services & GraphQL
import {
  useUpdateSchoolProfile,
  SchoolUpdateInput,
} from "../../../services/schoolService";
import { nasaLog } from "../../../../auth/nasaLogger";

type CreateAdminMembersScreenProps = {
  navigation: StackNavigationProp<
    AdminOnboardingStackParamList,
    "CreateAdminMembers"
  >;
  route: {
    params?: {
      schoolId: string;
    };
  };
};

type AdminMember = {
  id: string;
  email: string;
  name: string;
  role?: string;
  addedAt?: string;
};

type SchoolQueryResponse = {
  getSchoolById: {
    _id: string;
    schoolName?: string;
    adminUsers?: AdminMember[];
  } | null;
};

// Define the GraphQL query here to ensure it matches your backend
const GET_SCHOOL_BY_ID = gql`
  query GetSchoolById($id: ID!) {
    getSchoolById(id: $id) {
      _id
      schoolName
      adminUsers {
        id
        name
        email
        role
        addedAt
      }
    }
  }
`;

const PRIMARY_ADMIN_ID = "primary";

const CreateAdminMembersScreen: React.FC<
  CreateAdminMembersScreenProps
> = ({ navigation, route }) => {
  // Safe parameter handling with fallbacks
  const schoolId = route?.params?.schoolId;
  
  // Form state - declare ALL hooks at the top level
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [isValid, setIsValid] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [hasValidSchoolId, setHasValidSchoolId] = useState(!!schoolId);

  // GraphQL hooks - conditionally skip if no schoolId
  const { data, loading, error, refetch } = useQuery<SchoolQueryResponse>(
    GET_SCHOOL_BY_ID,
    {
      variables: { id: schoolId || "" },
      skip: !schoolId, // Skip query if no schoolId
      fetchPolicy: "cache-and-network",
      errorPolicy: "all",
      notifyOnNetworkStatusChange: true,
      onError: (err) => {
        const errorMessage = err.message || "Unknown GraphQL error";
        setQueryError(errorMessage);
        nasaLog("ERROR", "CreateAdminMembersScreen", "GraphQL query error", {
          error: errorMessage,
          schoolId,
        });
      },
      onCompleted: (data) => {
        setQueryError(null);
        nasaLog("DEBUG", "CreateAdminMembersScreen", "GraphQL query completed", {
          schoolId: data?.getSchoolById?._id,
          adminCount: data?.getSchoolById?.adminUsers?.length || 0,
          hasData: !!data?.getSchoolById,
        });
      }
    }
  );

  const { updateSchoolProfile } = useUpdateSchoolProfile();

  // Check for valid schoolId on mount and update
  useEffect(() => {
    const isValidSchoolId = schoolId && typeof schoolId === 'string' && schoolId.trim() !== '';
    setHasValidSchoolId(!!isValidSchoolId);
    
    nasaLog("DEBUG", "CreateAdminMembersScreen", "Component initialized", {
      schoolId,
      hasSchoolId: !!isValidSchoolId,
    });
  }, [schoolId]);

  // Initialize admins list when data is available
  useEffect(() => {
    if (data?.getSchoolById) {
      try {
        if (data.getSchoolById.adminUsers?.length) {
          const existingAdmins = data.getSchoolById.adminUsers
            .filter(admin => admin && admin.id && admin.email && admin.name)
            .map((admin) => ({
              id: admin.id,
              email: admin.email,
              name: admin.name,
              role: admin.role || "admin",
              addedAt: admin.addedAt,
            }));
          setAdmins(existingAdmins);
        } else {
          // Initialize with placeholder primary admin if none exist
          setAdmins([{
            id: PRIMARY_ADMIN_ID,
            email: "your-email@school.edu",
            name: "You (Primary Admin)",
            role: "primary_admin",
          }]);
        }
      } catch (initError) {
        nasaLog("ERROR", "CreateAdminMembersScreen", "Error initializing admins", {
          error: initError instanceof Error ? initError.message : String(initError)
        });
        // Fallback to primary admin
        setAdmins([{
          id: PRIMARY_ADMIN_ID,
          email: "your-email@school.edu",
          name: "You (Primary Admin)",
          role: "primary_admin",
        }]);
      }
    }
  }, [data]);

  // Early return for missing schoolId - must be after all hooks
  if (!hasValidSchoolId) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>School ID is missing</Text>
        <Text style={styles.errorSubText}>
          Please go back and try again.
        </Text>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const validateInputs = (): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = emailRegex.test(email.trim()) && name.trim().length > 0;
    setIsValid(valid);
    return valid;
  };

  const saveAdminUsers = useCallback(
    async (adminUsers: AdminMember[]) => {
      setIsUpdating(true);
      try {
        const adminUsersInput: SchoolUpdateInput["adminUsers"] = adminUsers
          .filter(admin => admin.id !== PRIMARY_ADMIN_ID) // Don't save the placeholder
          .map((admin) => ({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role || "admin",
          }));

        nasaLog("DEBUG", "CreateAdminMembersScreen", "Saving admin users", {
          schoolId,
          adminCount: adminUsersInput.length,
        });

        await updateSchoolProfile({
          id: schoolId,
          adminUsers: adminUsersInput,
        });

        nasaLog("SUCCESS", "CreateAdminMembersScreen", "Admin users updated successfully");
      } catch (err: any) {
        nasaLog("ERROR", "CreateAdminMembersScreen", "Error updating admin users", {
          error: err.message,
        });
        Alert.alert("Error", "Failed to save admin users. Please try again.");
      } finally {
        setIsUpdating(false);
      }
    },
    [schoolId, updateSchoolProfile]
  );

  const addAdmin = async () => {
    if (!validateInputs()) return;

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    // Prevent duplicate emails
    const emailExists = admins.some(
      (admin) => admin.email.toLowerCase() === trimmedEmail
    );
    if (emailExists) {
      Alert.alert("Error", "An admin with this email already exists");
      return;
    }

    const newAdmin: AdminMember = {
      id: `admin_${Date.now()}`,
      email: trimmedEmail,
      name: trimmedName,
      role: "admin",
    };

    const updatedAdmins = [...admins, newAdmin];
    setAdmins(updatedAdmins);
    
    // Don't save the placeholder admin
    if (updatedAdmins.length > 1 || updatedAdmins[0]?.id !== PRIMARY_ADMIN_ID) {
      await saveAdminUsers(updatedAdmins);
    }

    // Reset form
    setEmail("");
    setName("");
    setIsValid(true);
  };

  const removeAdmin = async (id: string) => {
    if (id === PRIMARY_ADMIN_ID) {
      Alert.alert("Error", "Cannot remove the primary admin");
      return;
    }
    
    Alert.alert(
      "Remove Admin",
      "Are you sure you want to remove this admin?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const updatedAdmins = admins.filter((admin) => admin.id !== id);
            setAdmins(updatedAdmins);
            await saveAdminUsers(updatedAdmins);
          },
        },
      ]
    );
  };

  const handleContinue = () => {
    if (admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length === 0) {
      Alert.alert("Error", "Please add at least one admin user");
      return;
    }
    navigation.navigate("InviteStaff");
  };

  const renderAdminItem = ({ item }: { item: AdminMember }) => (
    <View style={styles.adminItem}>
      <View style={styles.adminInfo}>
        <Text style={styles.adminName}>{item.name}</Text>
        <Text style={styles.adminEmail}>{item.email}</Text>
        {item.role && (
          <Text style={styles.adminRole}>
            {item.role.replace('_', ' ').toLowerCase()}
          </Text>
        )}
      </View>
      {item.id !== PRIMARY_ADMIN_ID && !isUpdating && (
        <TouchableOpacity
          onPress={() => removeAdmin(item.id)}
          style={styles.removeButton}
        >
          <Icon name="close" size={24} color="#FF3B30" />
        </TouchableOpacity>
      )}
    </View>
  );

  // If there's a GraphQL error, show error screen
  if (error && !data?.getSchoolById) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Error Loading Data</Text>
        <Text style={styles.errorSubText}>
          {queryError || "Unable to load school information"}
        </Text>
        <TouchableOpacity 
          onPress={() => refetch()} 
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={[styles.retryButton, { marginTop: 12, backgroundColor: '#6c757d' }]}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show loading state
  if (loading && !data?.getSchoolById) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading school data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Admin Team</Text>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          {admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length}/5 admins added
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { 
                width: `${Math.min(
                  (admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length / 5) * 100, 
                  100
                )}%` 
              },
            ]}
          />
        </View>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        <View style={styles.inputRow}>
          <View style={[styles.inputContainer, { marginRight: 12 }]}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={[styles.input, !isValid && styles.inputError]}
              placeholder="Full name"
              value={name}
              onChangeText={setName}
              editable={!isUpdating}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, !isValid && styles.inputError]}
              placeholder="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isUpdating}
            />
          </View>
        </View>

        {!isValid && (
          <Text style={styles.errorText}>
            Please enter valid name and email
          </Text>
        )}

        <TouchableOpacity
          style={[styles.addButton, isUpdating && styles.disabledButton]}
          onPress={addAdmin}
          disabled={isUpdating || admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length >= 5}
        >
          <Icon
            name="add"
            size={24}
            color={isUpdating ? "#8E8E93" : "#007AFF"}
          />
          <Text
            style={[styles.addButtonText, isUpdating && styles.disabledText]}
          >
            {isUpdating ? "Adding..." : "Add Team Member"}
          </Text>
        </TouchableOpacity>

        {admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length >= 5 && (
          <Text style={styles.limitText}>Maximum of 5 admin users reached</Text>
        )}
      </View>

      {/* Admin List */}
      <FlatList
        data={admins}
        renderItem={renderAdminItem}
        keyExtractor={(item) => item.id}
        style={styles.adminList}
        contentContainerStyle={styles.adminListContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Continue Button */}
      <TouchableOpacity
        style={[styles.primaryButton, isUpdating && styles.disabledButton]}
        onPress={handleContinue}
        disabled={isUpdating || admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length === 0}
      >
        <Text style={[styles.buttonText, isUpdating && styles.disabledText]}>
          {isUpdating ? "Saving..." : "Continue"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#FFFFFF" },
  centered: { justifyContent: "center", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 16, color: "#1C1C1E" },
  progressContainer: { marginBottom: 24 },
  progressText: { fontSize: 16, color: "#8E8E93", marginBottom: 8 },
  progressBar: {
    height: 8,
    backgroundColor: "#F2F2F7",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#007AFF" },
  formContainer: { marginBottom: 24 },
  inputRow: { flexDirection: "row", marginBottom: 16 },
  inputContainer: { flex: 1 },
  label: { fontSize: 14, fontWeight: "500", marginBottom: 8, color: "#1C1C1E" },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },
  inputError: { borderColor: "#FF3B30" },
  errorText: { 
    color: "#FF3B30", 
    fontSize: 16, 
    marginBottom: 8,
    textAlign: "center",
    fontWeight: "600",
  },
  errorSubText: {
    color: "#8E8E93",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  limitText: {
    color: "#8E8E93",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  addButton: { 
    flexDirection: "row", 
    alignItems: "center", 
    paddingVertical: 12,
    justifyContent: "center",
  },
  addButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 8,
  },
  disabledButton: { opacity: 0.6 },
  disabledText: { color: "#8E8E93" },
  adminList: { flex: 1, marginBottom: 24 },
  adminListContent: { paddingBottom: 16 },
  adminItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    marginBottom: 8,
  },
  adminInfo: { flex: 1 },
  adminName: { fontSize: 16, fontWeight: "500", color: "#1C1C1E" },
  adminEmail: { fontSize: 14, color: "#8E8E93", marginTop: 4 },
  adminRole: {
    fontSize: 12,
    color: "#007AFF",
    marginTop: 2,
    textTransform: "capitalize",
  },
  removeButton: { padding: 8 },
  primaryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  retryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    minWidth: 100,
    alignItems: "center",
  },
  retryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "500" },
  loadingText: {
    marginTop: 12,
    color: "#8E8E93",
    fontSize: 14,
  },
});

export default CreateAdminMembersScreen;
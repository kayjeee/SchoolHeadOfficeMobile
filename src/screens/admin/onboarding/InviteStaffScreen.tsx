// screens/admin/onboarding/InviteStaffScreen.tsx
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
  ScrollView,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useQuery, gql } from "@apollo/client";

// Navigation
import { AdminOnboardingStackParamList } from "../../../navigation/AdminOnboardingNavigator";

// Services
import {
  useUpdateSchoolProfile,
  SchoolUpdateInput,
} from "../../../services/schoolService";
import { nasaLog } from "../../../../auth/nasaLogger";

// Types
interface Invite {
  id: string;
  email: string;
  role: string;
  status: string;
  invitedAt?: string;
}

interface SchoolWithInvites {
  _id: string;
  schoolName: string;
  invites: Invite[];
}

// Query: fetch school with invites
const GET_SCHOOL_WITH_INVITES = gql`
  query GetSchoolById($id: ID!) {
    getSchoolById(id: $id) {
      _id
      schoolName
      invites {
        id
        email
        role
        status
        invitedAt
      }
    }
  }
`;

type InviteStaffScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, "InviteStaff">;
  route: { params: { schoolId: string } };
};

const InviteStaffScreen: React.FC<InviteStaffScreenProps> = ({
  navigation,
  route,
}) => {
  const { schoolId } = route.params;
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("teacher");
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  // GraphQL query to fetch school with invites
  const { data, loading, error, refetch } = useQuery<{ getSchoolById: SchoolWithInvites }>(
    GET_SCHOOL_WITH_INVITES,
    {
      variables: { id: schoolId },
      fetchPolicy: "network-only",
      onError: (err) => {
        nasaLog("ERROR", "InviteStaffScreen", "Failed to fetch school invites", {
          error: err.message,
          schoolId,
        });
      },
      onCompleted: (data) => {
        nasaLog("DEBUG", "InviteStaffScreen", "School invites loaded", {
          schoolId,
          inviteCount: data.getSchoolById.invites.length,
        });
      },
    }
  );

  const { updateSchoolProfile } = useUpdateSchoolProfile();

  // Initialize invites from backend
  useEffect(() => {
    if (data?.getSchoolById?.invites) {
      setInvites(data.getSchoolById.invites);
    }
  }, [data]);

  // Add invite locally
  const addInvite = () => {
    if (!email.trim()) {
      Alert.alert("Validation", "Please enter a valid email address");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert("Validation", "Please enter a valid email address");
      return;
    }

    // Check for duplicates
    const normalizedEmail = email.trim().toLowerCase();
    if (invites.find((i) => i.email.toLowerCase() === normalizedEmail)) {
      Alert.alert("Duplicate", "This email has already been invited");
      return;
    }

    const newInvite: Invite = {
      id: `invite_${Date.now()}`,
      email: email.trim(),
      role,
      status: "pending",
      invitedAt: new Date().toISOString(),
    };

    setInvites([...invites, newInvite]);
    setEmail("");
  };

  // Remove invite
  const removeInvite = (id: string) => {
    setInvites(invites.filter((i) => i.id !== id));
  };

  // Update invite status
  const updateInviteStatus = (id: string, newStatus: string) => {
    setInvites(
      invites.map((invite) =>
        invite.id === id ? { ...invite, status: newStatus } : invite
      )
    );
  };

  // Persist invites to backend
const saveInvites = useCallback(async () => {
  setIsUpdating(true);
  try {
    // Create the payload with proper invite structure
    const payload: SchoolUpdateInput = {
      id: schoolId,
      invites: invites.map(invite => ({
        id: invite.id || `temp_${Date.now()}`, // Ensure ID exists
        email: invite.email,
        role: invite.role,
        status: invite.status || "pending",
        // invitedAt is optional but can be included
        ...(invite.invitedAt && { invitedAt: invite.invitedAt })
      }))
    };

    console.log("Saving invites payload:", JSON.stringify(payload, null, 2));
    
    const result = await updateSchoolProfile(payload);
    console.log("Update result:", result);
    
    return true;
  } catch (err: any) {
    console.error("Save invites error:", err);
    Alert.alert("Error", "Could not save invites. Please try again.");
    return false;
  } finally {
    setIsUpdating(false);
  }
}, [invites, schoolId, updateSchoolProfile]);

  // Handle continue button press
  const handleContinue = useCallback(async () => {
    if (invites.length === 0) {
      // Allow skipping if no invites
      navigation.navigate("DashboardTour");
      return;
    }

    const success = await saveInvites();
    if (success) {
      navigation.navigate("DashboardTour");
    }
  }, [invites, saveInvites, navigation]);

  // Handle skip button press
  const handleSkip = useCallback(async () => {
    if (invites.length > 0) {
      // Save any existing invites before skipping
      await saveInvites();
    }
    navigation.navigate("DashboardTour");
  }, [invites, saveInvites, navigation]);

  // Render invite item
  const renderInviteItem = ({ item }: { item: Invite }) => (
    <View style={styles.inviteItem}>
      <View style={styles.inviteInfo}>
        <Text style={styles.inviteEmail}>{item.email}</Text>
        <View style={styles.inviteMeta}>
          <Text style={styles.inviteRole}>{item.role}</Text>
          <View
            style={[
              styles.statusBadge,
              item.status === "accepted"
                ? styles.statusAccepted
                : item.status === "rejected"
                ? styles.statusRejected
                : styles.statusPending,
            ]}
          >
            <Text style={styles.statusText}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => removeInvite(item.id)}
        style={styles.removeButton}
      >
        <Icon name="close" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  // Loading state
  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading invites...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Icon name="error-outline" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Failed to load invites</Text>
        <Text style={styles.errorSubText}>
          {error.message || "Please check your connection and try again"}
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Invite Staff Members</Text>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>
              {invites.length > 0 ? "Save & Skip" : "Skip"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Benefits Card */}
        <View style={styles.benefitsCard}>
          <Icon name="group" size={32} color="#007AFF" style={styles.benefitIcon} />
          <Text style={styles.benefitTitle}>Why invite staff?</Text>
          <Text style={styles.benefitText}>
            Adding teachers and principals enhances parent-teacher communication,
            streamlines announcements, and improves overall engagement.
          </Text>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter staff email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isUpdating}
          />

          <Text style={styles.label}>Role</Text>
          <View style={styles.roleContainer}>
            {["teacher", "principal", "other"].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleButton, role === r && styles.roleButtonActive]}
                onPress={() => setRole(r)}
                disabled={isUpdating}
              >
                <Text
                  style={[styles.roleText, role === r && styles.roleTextActive]}
                >
                  {r === "other" 
                    ? "Other Staff" 
                    : r.charAt(0).toUpperCase() + r.slice(1)
                  }
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.addButton, isUpdating && styles.disabledButton]}
            onPress={addInvite}
            disabled={isUpdating}
          >
            <Icon
              name="add"
              size={24}
              color={isUpdating ? "#8E8E93" : "#007AFF"}
            />
            <Text
              style={[styles.addButtonText, isUpdating && styles.disabledText]}
            >
              Add Staff Member
            </Text>
          </TouchableOpacity>
        </View>

        {/* Invites List */}
        {invites.length > 0 && (
          <View style={styles.invitesSection}>
            <Text style={styles.invitesTitle}>
              Pending Invites ({invites.filter(i => i.status === "pending").length})
            </Text>
            <FlatList
              data={invites}
              renderItem={renderInviteItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        )}
      </ScrollView>

      {/* Continue Button */}
      <TouchableOpacity
        style={[
          styles.primaryButton,
          (isUpdating) && styles.disabledButton,
        ]}
        onPress={handleContinue}
        disabled={isUpdating}
      >
        {isUpdating ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {invites.length > 0 ? "Send Invites & Continue" : "Continue"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    padding: 24,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1C1C1E",
    flex: 1,
  },
  skipText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "500",
  },
  benefitsCard: {
    backgroundColor: "#F0F7FF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  benefitIcon: {
    marginBottom: 12,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    color: "#1C1C1E",
    lineHeight: 20,
  },
  formContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: "#1C1C1E",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginHorizontal: 4,
    backgroundColor: "#fff",
  },
  roleButtonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  roleText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1C1C1E",
  },
  roleTextActive: {
    color: "#fff",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  addButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: "#8E8E93",
  },
  invitesSection: {
    marginBottom: 24,
  },
  invitesTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1C1C1E",
    marginBottom: 12,
  },
  inviteItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    marginBottom: 8,
  },
  inviteInfo: {
    flex: 1,
  },
  inviteEmail: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1C1C1E",
    marginBottom: 4,
  },
  inviteMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  inviteRole: {
    fontSize: 14,
    color: "#8E8E93",
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPending: {
    backgroundColor: "#FFD600",
  },
  statusAccepted: {
    backgroundColor: "#34C759",
  },
  statusRejected: {
    backgroundColor: "#FF3B30",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#fff",
  },
  removeButton: {
    padding: 8,
  },
  primaryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    margin: 24,
    marginTop: 0,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#8E8E93",
  },
  errorText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FF3B30",
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubText: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
});

export default InviteStaffScreen;
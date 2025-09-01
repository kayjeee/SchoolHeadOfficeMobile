import React, { useState, useEffect } from "react";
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
import { useQuery, useMutation, gql } from "@apollo/client";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AdminOnboardingStackParamList } from "../../../navigation/AdminOnboardingNavigator";

// ==================== GraphQL ==================== //
const GET_SCHOOL_WITH_INVITES = gql`
  query GetSchoolWithInvites($id: ID!) {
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

const ADD_INVITE_TO_SCHOOL = gql`
  mutation AddInviteToSchool($schoolId: ID!, $inviteData: InviteInput!) {
    addInviteToSchool(schoolId: $schoolId, inviteData: $inviteData) {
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

const REMOVE_INVITE_FROM_SCHOOL = gql`
  mutation RemoveInviteFromSchool($schoolId: ID!, $inviteId: ID!) {
    removeInviteFromSchool(schoolId: $schoolId, inviteId: $inviteId) {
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

// ==================== Types ==================== //
type InviteStaffScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, "InviteStaff">;
  route: { params?: { schoolId: string } };
};

type Invite = {
  id: string;
  email: string;
  role: string;
  status: string;
  invitedAt?: string;
};

// ==================== Component ==================== //
const InviteStaffScreen: React.FC<InviteStaffScreenProps> = ({
  navigation,
  route,
}) => {
  const schoolId = route?.params?.schoolId;

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("teacher");
  const [invites, setInvites] = useState<Invite[]>([]);
  const [debugInfo, setDebugInfo] = useState<string>("");

  const {
    data,
    loading,
    error,
    refetch,
  } = useQuery(GET_SCHOOL_WITH_INVITES, {
    variables: { id: schoolId },
    skip: !schoolId,
    fetchPolicy: "cache-and-network",
    onCompleted: (data) => {
      console.log("GraphQL query completed:", data);
      setDebugInfo(`Data received: ${JSON.stringify(data)}`);
    },
    onError: (error) => {
      console.error("GraphQL query error:", error);
      setDebugInfo(`Error: ${error.message}`);
    },
  });

  const [addInvite, { loading: addingInvite }] = useMutation(ADD_INVITE_TO_SCHOOL, {
    onCompleted: (data) => {
      console.log("Add invite completed:", data);
      if (data?.addInviteToSchool?.invites) {
        setInvites(data.addInviteToSchool.invites);
        setDebugInfo(`Invite added successfully. Total invites: ${data.addInviteToSchool.invites.length}`);
      }
      setEmail("");
    },
    onError: (error) => {
      console.error("Add invite error:", error);
      setDebugInfo(`Add invite error: ${error.message}`);
      Alert.alert("Error", "Failed to add invite. Please try again.");
    },
  });

  const [removeInvite, { loading: removingInvite }] = useMutation(REMOVE_INVITE_FROM_SCHOOL, {
    onCompleted: (data) => {
      console.log("Remove invite completed:", data);
      if (data?.removeInviteFromSchool?.invites) {
        setInvites(data.removeInviteFromSchool.invites);
        setDebugInfo(`Invite removed. Total invites: ${data.removeInviteFromSchool.invites.length}`);
      }
    },
    onError: (error) => {
      console.error("Remove invite error:", error);
      setDebugInfo(`Remove invite error: ${error.message}`);
      Alert.alert("Error", "Failed to remove invite. Please try again.");
    },
  });

  useEffect(() => {
    console.log("Data changed:", data);
    if (data?.getSchoolById?.invites) {
      console.log("Setting invites:", data.getSchoolById.invites);
      setInvites(data.getSchoolById.invites);
      setDebugInfo(`Loaded ${data.getSchoolById.invites.length} invites`);
    } else if (data && !data.getSchoolById?.invites) {
      console.log("No invites in data");
      setInvites([]);
      setDebugInfo("No invites found in response");
    }
  }, [data]);

  // Debug useEffect
  useEffect(() => {
    console.log("Invites state updated:", invites);
  }, [invites]);

  // ==================== Handlers ==================== //
  const handleAddInvite = async () => {
    if (!email.trim()) {
      return Alert.alert("Error", "Email is required");
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return Alert.alert("Error", "Please enter a valid email address");
    }

    // Check for duplicate emails
    const isDuplicate = invites.some(
      (invite) => invite.email.toLowerCase() === email.trim().toLowerCase()
    );
    
    if (isDuplicate) {
      return Alert.alert("Error", "This email has already been invited");
    }

    try {
      await addInvite({
        variables: { 
          schoolId, 
          inviteData: { 
            email: email.trim(), 
            role 
          } 
        },
      });
    } catch (err) {
      console.error("Error in handleAddInvite:", err);
      // Error is handled in onError callback
    }
  };

  const handleRemoveInvite = async (inviteId: string) => {
    Alert.alert(
      "Remove Invite",
      "Are you sure you want to remove this invite?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeInvite({ 
                variables: { 
                  schoolId, 
                  inviteId 
                } 
              });
            } catch (err) {
              console.error("Error in handleRemoveInvite:", err);
              // Error is handled in onError callback
            }
          },
        },
      ]
    );
  };

  const renderInviteItem = ({ item }: { item: Invite }) => (
    <View style={styles.inviteItem}>
      <View style={styles.inviteInfo}>
        <Text style={styles.inviteEmail}>{item.email}</Text>
        <Text style={styles.inviteRole}>Role: {item.role}</Text>
        {item.status && <Text style={styles.inviteStatus}>Status: {item.status}</Text>}
        {item.invitedAt && (
          <Text style={styles.inviteDate}>
            Invited: {new Date(item.invitedAt).toLocaleDateString()}
          </Text>
        )}
      </View>
      <TouchableOpacity 
        onPress={() => handleRemoveInvite(item.id)}  
        disabled={removingInvite}
        style={[styles.removeButton, removingInvite && styles.disabledButton]}
      >
        <Icon name="close" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  const handleSkip = () => {
   navigation.navigate('DashboardTour');
  };

  // ==================== Render ==================== //
  if (!schoolId) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Icon name="error-outline" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Missing school information</Text>
        <Text style={styles.errorSubText}>
          Please go back and try again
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

  if (loading && !data) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading invites...</Text>
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Icon name="error-outline" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading invites</Text>
        <Text style={styles.errorSubText}>
          {error.message || "Please try again"}
        </Text>
        <Text style={styles.debugText}>{debugInfo}</Text>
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
      {/* Debug info - remove in production */}
      <Text style={styles.debugInfo} numberOfLines={2}>
        Debug: {loading ? "Loading..." : error ? error.message : `Invites: ${invites.length}`}
      </Text>
      
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Invite Staff Members</Text>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        {/* Why Invite Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Why invite staff?</Text>
          <Text style={styles.infoText}>
            Adding teachers and principals enhances parent-teacher communication,
            streamlines announcements, and improves overall engagement.
          </Text>
        </View>

        {/* Email Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter staff email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!addingInvite}
          />
        </View>

        {/* Role Selector */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Role</Text>
          <View style={styles.roleContainer}>
            {["teacher", "principal", "other"].map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setRole(r)}
                style={[
                  styles.roleButton,
                  role === r ? styles.roleButtonActive : styles.roleButtonInactive
                ]}
              >
                <Text style={[
                  styles.roleButtonText,
                  role === r ? styles.roleButtonTextActive : styles.roleButtonTextInactive
                ]}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Add Button */}
        <TouchableOpacity 
          onPress={handleAddInvite}
          style={[styles.addButton, addingInvite && styles.disabledButton]}
          disabled={addingInvite || !email.trim()}
        >
          {addingInvite ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <>
              <Icon name="add-circle" size={20} color="#007AFF" />
              <Text style={styles.addButtonText}>Add Staff Member</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Invites List */}
        {invites.length > 0 ? (
          <View style={styles.listContainer}>
            <Text style={styles.listTitle}>
              Invites to Send ({invites.length})
            </Text>
            
            <FlatList
              data={invites}
              renderItem={renderInviteItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              style={styles.inviteList}
            />
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Icon name="mail-outline" size={48} color="#C7C7CC" />
            <Text style={styles.emptyText}>No invites sent yet</Text>
            <Text style={styles.emptySubText}>
              Add staff email addresses to send invitations
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => navigation.navigate("DashboardTour")}
        >
          <Text style={styles.continueButtonText}>
            {invites.length > 0 ? "Send Invites & Continue" : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ==================== Styles ==================== //
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: "#fff" 
  },
  scrollView: {
    flex: 1,
  },
  centered: { 
    justifyContent: "center", 
    alignItems: "center" 
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  skipText: {
    color: "#007AFF",
    fontWeight: "500",
    fontSize: 16,
  },
  infoCard: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E40AF",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#F9FAFB",
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  roleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  roleButtonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  roleButtonInactive: {
    backgroundColor: "#fff",
    borderColor: "#D1D5DB",
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: "500",
    textTransform: "capitalize",
  },
  roleButtonTextActive: {
    color: "#fff",
  },
  roleButtonTextInactive: {
    color: "#374151",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  addButtonText: {
    color: "#007AFF",
    fontWeight: "500",
    fontSize: 14,
    marginLeft: 8,
  },
  listContainer: {
    marginBottom: 24,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 12,
  },
  inviteList: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
  },
  inviteItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  inviteInfo: {
    flex: 1,
  },
  inviteEmail: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111827",
    marginBottom: 4,
  },
  inviteRole: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 2,
  },
  inviteStatus: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 2,
  },
  inviteDate: {
    fontSize: 12,
    color: "#6B7280",
    fontStyle: "italic",
  },
  removeButton: {
    padding: 4,
  },
  disabledButton: {
    opacity: 0.5,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 16,
  },
  backButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  backButtonText: {
    color: "#374151",
    fontWeight: "600",
    fontSize: 16,
  },
  continueButton: {
    flex: 1,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  continueButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
  },
  errorText: { 
    color: "#EF4444", 
    fontSize: 18, 
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
  },
  errorSubText: {
    color: "#6B7280",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  debugText: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  debugInfo: {
    fontSize: 10,
    color: "red",
    backgroundColor: "#FFF0F0",
    padding: 4,
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    minWidth: 120,
    alignItems: "center",
  },
  retryButtonText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "600" 
  },
});

export default InviteStaffScreen;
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
  console.log("🏗️ CreateAdminMembersScreen: Component rendering", {
    timestamp: new Date().toISOString(),
    routeParams: route?.params,
    schoolId: route?.params?.schoolId
  });

  // Safe parameter handling with fallbacks
  const schoolId = route?.params?.schoolId;
  
  console.log("📋 CreateAdminMembersScreen: Initial state setup", {
    schoolId,
    hasSchoolId: !!schoolId,
    schoolIdType: typeof schoolId
  });
  
  // Form state - declare ALL hooks at the top level
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [isValid, setIsValid] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [hasValidSchoolId, setHasValidSchoolId] = useState(!!schoolId);

  console.log("🎯 CreateAdminMembersScreen: Hooks initialized", {
    adminCount: admins.length,
    isValid,
    isUpdating,
    hasValidSchoolId
  });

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
        console.error("❌ CreateAdminMembersScreen: GraphQL Error", {
          timestamp: new Date().toISOString(),
          error: errorMessage,
          errorDetails: err,
          schoolId,
          networkError: err.networkError,
          graphQLErrors: err.graphQLErrors
        });
        setQueryError(errorMessage);
        nasaLog("ERROR", "CreateAdminMembersScreen", "GraphQL query error", {
          error: errorMessage,
          schoolId,
        });
      },
      onCompleted: (data) => {
        console.log("✅ CreateAdminMembersScreen: GraphQL Query Completed", {
          timestamp: new Date().toISOString(),
          schoolId: data?.getSchoolById?._id,
          schoolName: data?.getSchoolById?.schoolName,
          adminCount: data?.getSchoolById?.adminUsers?.length || 0,
          hasData: !!data?.getSchoolById,
          adminUsers: data?.getSchoolById?.adminUsers
        });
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
    console.log("🔍 CreateAdminMembersScreen: useEffect - Validating schoolId", {
      timestamp: new Date().toISOString(),
      schoolId,
      schoolIdTrimmed: schoolId?.trim?.(),
      isString: typeof schoolId === 'string'
    });

    const isValidSchoolId = schoolId && typeof schoolId === 'string' && schoolId.trim() !== '';
    setHasValidSchoolId(!!isValidSchoolId);
    
    console.log("📊 CreateAdminMembersScreen: SchoolId validation result", {
      isValidSchoolId: !!isValidSchoolId,
      willSkipQuery: !isValidSchoolId
    });
    
    nasaLog("DEBUG", "CreateAdminMembersScreen", "Component initialized", {
      schoolId,
      hasSchoolId: !!isValidSchoolId,
    });
  }, [schoolId]);

  // Initialize admins list when data is available
  useEffect(() => {
    console.log("🔄 CreateAdminMembersScreen: useEffect - Processing school data", {
      timestamp: new Date().toISOString(),
      hasData: !!data?.getSchoolById,
      schoolData: data?.getSchoolById,
      existingAdminUsers: data?.getSchoolById?.adminUsers
    });

    if (data?.getSchoolById) {
      try {
        console.log("🏭 CreateAdminMembersScreen: Processing existing admin users", {
          rawAdminUsers: data.getSchoolById.adminUsers,
          adminUsersLength: data.getSchoolById.adminUsers?.length
        });

        if (data.getSchoolById.adminUsers?.length) {
          const existingAdmins = data.getSchoolById.adminUsers
            .filter(admin => {
              const isValid = admin && admin.id && admin.email && admin.name;
              console.log("🔍 CreateAdminMembersScreen: Filtering admin", {
                admin,
                isValid,
                hasId: !!admin?.id,
                hasEmail: !!admin?.email,
                hasName: !!admin?.name
              });
              return isValid;
            })
            .map((admin) => {
              const mappedAdmin = {
                id: admin.id,
                email: admin.email,
                name: admin.name,
                role: admin.role || "admin",
                addedAt: admin.addedAt,
              };
              console.log("🗂️ CreateAdminMembersScreen: Mapped admin", {
                original: admin,
                mapped: mappedAdmin
              });
              return mappedAdmin;
            });
          
          console.log("✅ CreateAdminMembersScreen: Setting existing admins", {
            existingAdminsCount: existingAdmins.length,
            existingAdmins
          });
          setAdmins(existingAdmins);
        } else {
          // Initialize with placeholder primary admin if none exist
          const placeholderAdmin = {
            id: PRIMARY_ADMIN_ID,
            email: "your-email@school.edu",
            name: "You (Primary Admin)",
            role: "primary_admin",
          };
          console.log("🎯 CreateAdminMembersScreen: No existing admins, setting placeholder", {
            placeholderAdmin
          });
          setAdmins([placeholderAdmin]);
        }
      } catch (initError) {
        console.error("❌ CreateAdminMembersScreen: Error initializing admins", {
          timestamp: new Date().toISOString(),
          error: initError,
          errorMessage: initError instanceof Error ? initError.message : String(initError),
          errorStack: initError instanceof Error ? initError.stack : undefined
        });
        
        nasaLog("ERROR", "CreateAdminMembersScreen", "Error initializing admins", {
          error: initError instanceof Error ? initError.message : String(initError)
        });
        
        // Fallback to primary admin
        const fallbackAdmin = {
          id: PRIMARY_ADMIN_ID,
          email: "your-email@school.edu",
          name: "You (Primary Admin)",
          role: "primary_admin",
        };
        console.log("🚨 CreateAdminMembersScreen: Using fallback admin", {
          fallbackAdmin
        });
        setAdmins([fallbackAdmin]);
      }
    }
  }, [data]);

  // Early return for missing schoolId - must be after all hooks
  if (!hasValidSchoolId) {
    console.warn("⚠️ CreateAdminMembersScreen: Missing valid schoolId, showing error screen", {
      hasValidSchoolId,
      schoolId
    });
    
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>School ID is missing</Text>
        <Text style={styles.errorSubText}>
          Please go back and try again.
        </Text>
        <TouchableOpacity 
          onPress={() => {
            console.log("🔙 CreateAdminMembersScreen: User clicked go back from error screen");
            navigation.goBack();
          }} 
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const validateInputs = (): boolean => {
    console.log("🔎 CreateAdminMembersScreen: validateInputs called", {
      timestamp: new Date().toISOString(),
      email: email,
      emailTrimmed: email.trim(),
      name: name,
      nameTrimmed: name.trim(),
      nameLength: name.trim().length
    });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const emailValid = emailRegex.test(email.trim());
    const nameValid = name.trim().length > 0;
    const valid = emailValid && nameValid;
    
    console.log("📊 CreateAdminMembersScreen: Validation results", {
      emailValid,
      nameValid,
      overallValid: valid,
      emailRegexTest: emailRegex.test(email.trim())
    });
    
    setIsValid(valid);
    return valid;
  };

  const saveAdminUsers = useCallback(
    async (adminUsers: AdminMember[]) => {
      console.log("💾 CreateAdminMembersScreen: saveAdminUsers called", {
        timestamp: new Date().toISOString(),
        adminUsers,
        adminUsersCount: adminUsers.length,
        schoolId,
        isUpdating
      });

      setIsUpdating(true);
      
      try {
        const adminUsersInput: SchoolUpdateInput["adminUsers"] = adminUsers
          .filter(admin => {
            const shouldInclude = admin.id !== PRIMARY_ADMIN_ID;
            console.log("🔍 CreateAdminMembersScreen: Filtering admin for save", {
              admin,
              isPrimary: admin.id === PRIMARY_ADMIN_ID,
              shouldInclude
            });
            return shouldInclude;
          })
          .map((admin) => {
            const mappedAdmin = {
              id: admin.id,
              name: admin.name,
              email: admin.email,
              role: admin.role || "admin",
            };
            console.log("🗂️ CreateAdminMembersScreen: Mapping admin for save", {
              original: admin,
              mapped: mappedAdmin
            });
            return mappedAdmin;
          });

        console.log("📤 CreateAdminMembersScreen: Prepared admin users for save", {
          adminUsersInput,
          inputCount: adminUsersInput.length,
          schoolId
        });

        nasaLog("DEBUG", "CreateAdminMembersScreen", "Saving admin users", {
          schoolId,
          adminCount: adminUsersInput.length,
        });

        console.log("🚀 CreateAdminMembersScreen: Calling updateSchoolProfile", {
          timestamp: new Date().toISOString(),
          updatePayload: {
            id: schoolId,
            adminUsers: adminUsersInput,
          }
        });

        await updateSchoolProfile({
          id: schoolId,
          adminUsers: adminUsersInput,
        });

        console.log("✅ CreateAdminMembersScreen: updateSchoolProfile completed successfully", {
          timestamp: new Date().toISOString(),
          savedAdminCount: adminUsersInput.length
        });

        nasaLog("SUCCESS", "CreateAdminMembersScreen", "Admin users updated successfully");
      } catch (err: any) {
        console.error("❌ CreateAdminMembersScreen: Error in saveAdminUsers", {
          timestamp: new Date().toISOString(),
          error: err,
          errorMessage: err.message,
          errorStack: err.stack,
          schoolId,
          adminUsersCount: adminUsers.length
        });

        nasaLog("ERROR", "CreateAdminMembersScreen", "Error updating admin users", {
          error: err.message,
        });
        Alert.alert("Error", "Failed to save admin users. Please try again.");
      } finally {
        console.log("🏁 CreateAdminMembersScreen: saveAdminUsers finally block", {
          timestamp: new Date().toISOString(),
          settingIsUpdatingToFalse: true
        });
        setIsUpdating(false);
      }
    },
    [schoolId, updateSchoolProfile]
  );

  const addAdmin = async () => {
    console.log("➕ CreateAdminMembersScreen: addAdmin called", {
      timestamp: new Date().toISOString(),
      email,
      name,
      currentAdminsCount: admins.length,
      currentAdmins: admins,
      isUpdating
    });

    // Validate inputs first
    console.log("🔍 CreateAdminMembersScreen: Validating inputs before adding admin");
    if (!validateInputs()) {
      console.warn("⚠️ CreateAdminMembersScreen: Validation failed, aborting add admin", {
        email,
        name,
        isValid
      });
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    console.log("✂️ CreateAdminMembersScreen: Processed input values", {
      originalEmail: email,
      trimmedEmail,
      originalName: name,
      trimmedName
    });

    // Check for duplicate emails
    console.log("🔍 CreateAdminMembersScreen: Checking for duplicate emails");
    const existingAdminEmails = admins.map(admin => ({
      id: admin.id,
      email: admin.email,
      emailLower: admin.email.toLowerCase()
    }));
    
    console.log("📧 CreateAdminMembersScreen: Existing admin emails", {
      existingAdminEmails,
      newEmailToCheck: trimmedEmail
    });

    const emailExists = admins.some((admin) => {
      const exists = admin.email.toLowerCase() === trimmedEmail;
      console.log("🔍 CreateAdminMembersScreen: Checking email against existing", {
        existingEmail: admin.email,
        existingEmailLower: admin.email.toLowerCase(),
        newEmail: trimmedEmail,
        matches: exists
      });
      return exists;
    });

    if (emailExists) {
      console.warn("⚠️ CreateAdminMembersScreen: Duplicate email detected", {
        duplicateEmail: trimmedEmail,
        existingAdmins: admins.map(a => ({ id: a.id, email: a.email }))
      });
      Alert.alert("Error", "An admin with this email already exists");
      return;
    }

    console.log("✅ CreateAdminMembersScreen: Email validation passed, creating new admin");

    const newAdmin: AdminMember = {
      id: `admin_${Date.now()}`,
      email: trimmedEmail,
      name: trimmedName,
      role: "admin",
    };

    console.log("👤 CreateAdminMembersScreen: New admin created", {
      newAdmin,
      generatedId: newAdmin.id,
      timestamp: Date.now()
    });

    const updatedAdmins = [...admins, newAdmin];
    
    console.log("📋 CreateAdminMembersScreen: Updated admins list", {
      previousAdminsCount: admins.length,
      newAdminsCount: updatedAdmins.length,
      updatedAdmins,
      addedAdmin: newAdmin
    });

    setAdmins(updatedAdmins);
    
    // Check if we should save (don't save if only placeholder exists)
    const shouldSave = updatedAdmins.length > 1 || updatedAdmins[0]?.id !== PRIMARY_ADMIN_ID;
    
    console.log("💾 CreateAdminMembersScreen: Determining if should save", {
      updatedAdminsLength: updatedAdmins.length,
      firstAdminId: updatedAdmins[0]?.id,
      isPrimaryAdmin: updatedAdmins[0]?.id === PRIMARY_ADMIN_ID,
      shouldSave
    });

    if (shouldSave) {
      console.log("🚀 CreateAdminMembersScreen: Proceeding to save admin users");
      await saveAdminUsers(updatedAdmins);
    } else {
      console.log("⏭️ CreateAdminMembersScreen: Skipping save (only placeholder admin exists)");
    }

    // Reset form
    console.log("🧹 CreateAdminMembersScreen: Resetting form fields", {
      previousEmail: email,
      previousName: name,
      previousIsValid: isValid
    });

    setEmail("");
    setName("");
    setIsValid(true);

    console.log("✅ CreateAdminMembersScreen: addAdmin completed successfully", {
      timestamp: new Date().toISOString(),
      finalAdminsCount: updatedAdmins.length,
      formReset: true
    });
  };

  const removeAdmin = async (id: string) => {
    console.log("🗑️ CreateAdminMembersScreen: removeAdmin called", {
      timestamp: new Date().toISOString(),
      adminIdToRemove: id,
      isPrimaryAdmin: id === PRIMARY_ADMIN_ID,
      currentAdmins: admins,
      currentAdminsCount: admins.length
    });

    if (id === PRIMARY_ADMIN_ID) {
      console.warn("⚠️ CreateAdminMembersScreen: Attempted to remove primary admin", {
        primaryAdminId: PRIMARY_ADMIN_ID,
        attemptedId: id
      });
      Alert.alert("Error", "Cannot remove the primary admin");
      return;
    }
    
    console.log("❓ CreateAdminMembersScreen: Showing confirmation alert for admin removal");

    Alert.alert(
      "Remove Admin",
      "Are you sure you want to remove this admin?",
      [
        { 
          text: "Cancel", 
          style: "cancel",
          onPress: () => {
            console.log("❌ CreateAdminMembersScreen: User cancelled admin removal", {
              cancelledRemovalId: id
            });
          }
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            console.log("🗑️ CreateAdminMembersScreen: User confirmed admin removal", {
              timestamp: new Date().toISOString(),
              removingAdminId: id,
              adminToRemove: admins.find(a => a.id === id)
            });

            const updatedAdmins = admins.filter((admin) => {
              const shouldKeep = admin.id !== id;
              console.log("🔍 CreateAdminMembersScreen: Filtering admin for removal", {
                admin,
                adminId: admin.id,
                targetId: id,
                shouldKeep
              });
              return shouldKeep;
            });

            console.log("📋 CreateAdminMembersScreen: Updated admins after removal", {
              previousCount: admins.length,
              newCount: updatedAdmins.length,
              removedAdminId: id,
              updatedAdmins
            });

            setAdmins(updatedAdmins);
            
            console.log("💾 CreateAdminMembersScreen: Saving updated admins after removal");
            await saveAdminUsers(updatedAdmins);
            
            console.log("✅ CreateAdminMembersScreen: Admin removal completed", {
              timestamp: new Date().toISOString(),
              removedId: id,
              finalAdminsCount: updatedAdmins.length
            });
          },
        },
      ]
    );
  };

  const handleContinue = () => {
    console.log("▶️ CreateAdminMembersScreen: handleContinue called", {
      timestamp: new Date().toISOString(),
      admins,
      adminsCount: admins.length,
      nonPrimaryAdmins: admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID),
      nonPrimaryAdminsCount: admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length
    });

    const nonPrimaryAdminsCount = admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length;
    
    if (nonPrimaryAdminsCount === 0) {
      console.warn("⚠️ CreateAdminMembersScreen: No non-primary admins found, showing error", {
        totalAdmins: admins.length,
        primaryAdminExists: admins.some(a => a.id === PRIMARY_ADMIN_ID),
        nonPrimaryAdminsCount
      });
      Alert.alert("Error", "Please add at least one admin user");
      return;
    }

    console.log("🚀 CreateAdminMembersScreen: Navigating to InviteStaff", {
      nonPrimaryAdminsCount,
      proceedingToNextScreen: true
    });
    
    navigation.navigate("InviteStaff", { schoolId });

  };

  const renderAdminItem = ({ item }: { item: AdminMember }) => {
    console.log("🎨 CreateAdminMembersScreen: renderAdminItem called", {
      item,
      isPrimary: item.id === PRIMARY_ADMIN_ID,
      isUpdating
    });

    return (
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
            onPress={() => {
              console.log("🗑️ CreateAdminMembersScreen: Remove button pressed", {
                adminToRemove: item,
                adminId: item.id
              });
              removeAdmin(item.id);
            }}
            style={styles.removeButton}
          >
            <Icon name="close" size={24} color="#FF3B30" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // If there's a GraphQL error, show error screen
  if (error && !data?.getSchoolById) {
    console.error("❌ CreateAdminMembersScreen: GraphQL error with no data, showing error screen", {
      error,
      queryError,
      hasData: !!data?.getSchoolById
    });

    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Error Loading Data</Text>
        <Text style={styles.errorSubText}>
          {queryError || "Unable to load school information"}
        </Text>
        <TouchableOpacity 
          onPress={() => {
            console.log("🔄 CreateAdminMembersScreen: User clicked retry from error screen");
            refetch();
          }} 
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => {
            console.log("🔙 CreateAdminMembersScreen: User clicked go back from GraphQL error screen");
            navigation.goBack();
          }} 
          style={[styles.retryButton, { marginTop: 12, backgroundColor: '#6c757d' }]}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show loading state
  if (loading && !data?.getSchoolById) {
    console.log("⏳ CreateAdminMembersScreen: Showing loading state", {
      loading,
      hasData: !!data?.getSchoolById
    });

    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading school data...</Text>
      </View>
    );
  }

  console.log("🎨 CreateAdminMembersScreen: Rendering main component", {
    timestamp: new Date().toISOString(),
    adminsCount: admins.length,
    nonPrimaryAdminsCount: admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length,
    isValid,
    isUpdating,
    email,
    name
  });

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
              onChangeText={(text) => {
                console.log("📝 CreateAdminMembersScreen: Name input changed", {
                  previousName: name,
                  newName: text,
                  textLength: text.length
                });
                setName(text);
              }}
              editable={!isUpdating}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, !isValid && styles.inputError]}
              placeholder="Email address"
              value={email}
              onChangeText={(text) => {
                console.log("📧 CreateAdminMembersScreen: Email input changed", {
                  previousEmail: email,
                  newEmail: text,
                  textLength: text.length
                });
                setEmail(text);
              }}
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
          onPress={() => {
            console.log("🔘 CreateAdminMembersScreen: Add button pressed", {
              timestamp: new Date().toISOString(),
              currentEmail: email,
              currentName: name,
              isUpdating,
              adminsCount: admins.length,
              maxReached: admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length >= 5
            });
            addAdmin();
          }}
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
        keyExtractor={(item) => {
          console.log("🔑 CreateAdminMembersScreen: FlatList keyExtractor", {
            item,
            key: item.id
          });
          return item.id;
        }}
        style={styles.adminList}
        contentContainerStyle={styles.adminListContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Continue Button */}
      <TouchableOpacity
        style={[styles.primaryButton, isUpdating && styles.disabledButton]}
        onPress={() => {
          console.log("▶️ CreateAdminMembersScreen: Continue button pressed", {
            timestamp: new Date().toISOString(),
            totalAdmins: admins.length,
            nonPrimaryAdmins: admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length,
            isUpdating,
            canContinue: admins.filter(admin => admin.id !== PRIMARY_ADMIN_ID).length > 0
          });
          handleContinue();
        }}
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
// src/services/schoolService.ts
import { useQuery, useMutation, ApolloError } from "@apollo/client";
import { GET_USER_SCHOOLS } from "../graphql/queries/school.queries";
import { UPDATE_SCHOOL } from "../graphql/mutations/school.mutations";
import { School, SchoolUpdateInput } from "../types/School";
import { nasaLog } from "../../auth/nasaLogger";

/**
 * @fileoverview School Service
 * @description Provides hooks and utilities for school-related operations.
 *              Includes comprehensive error handling and logging following NASA standards.
 */

/**
 * Enhanced error handler for GraphQL operations
 */
const handleGraphQLError = (error: ApolloError, operation: string, context?: Record<string, any>) => {
  console.error("❌ SchoolService: GraphQL Error Handler", {
    timestamp: new Date().toISOString(),
    operation,
    errorMessage: error.message,
    context,
    graphQLErrors: error.graphQLErrors,
    networkError: error.networkError
  });

  const errorDetails = {
    operation,
    message: error.message,
    graphQLErrors: error.graphQLErrors?.map(err => ({
      message: err.message,
      extensions: err.extensions,
      locations: err.locations,
      path: err.path,
    })),
    networkError: error.networkError ? {
      message: error.networkError.message,
      name: error.networkError.name,
      statusCode: (error.networkError as any)?.statusCode,
    } : null,
    ...context,
  };

  nasaLog("ERROR", "schoolService", `GraphQL operation failed: ${operation}`, errorDetails);
  
  // Return user-friendly error message
  if (error.networkError) {
    return `Network error: Unable to connect to server. Please check your connection.`;
  }
  
  if (error.graphQLErrors?.length > 0) {
    const mainError = error.graphQLErrors[0];
    return mainError.message || 'An unexpected error occurred';
  }
  
  return error.message || 'An unexpected error occurred';
};

/**
 * Validates school update data before sending to server
 */
const validateUpdateData = (updateData: SchoolUpdateInput): { isValid: boolean; errors: string[] } => {
  console.log("🔍 SchoolService: validateUpdateData called", {
    timestamp: new Date().toISOString(),
    updateData,
    updateDataKeys: Object.keys(updateData)
  });

  const errors: string[] = [];

  if (!updateData.id) {
    console.error("❌ SchoolService: Validation - Missing school ID");
    errors.push("School ID is required");
  }

  if (updateData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)) {
    console.error("❌ SchoolService: Validation - Invalid email format", {
      email: updateData.email
    });
    errors.push("Invalid email format");
  }

  if (updateData.phone && !/^\+?[\d\s\-\(\)]{10,}$/.test(updateData.phone)) {
    console.error("❌ SchoolService: Validation - Invalid phone format", {
      phone: updateData.phone
    });
    errors.push("Invalid phone number format");
  }

  if (updateData.name && updateData.name.trim().length < 2) {
    console.error("❌ SchoolService: Validation - School name too short", {
      name: updateData.name,
      nameLength: updateData.name.trim().length
    });
    errors.push("School name must be at least 2 characters long");
  }

  // Validate adminUsers if provided
  if (updateData.adminUsers) {
    console.log("👥 SchoolService: Validating admin users", {
      adminUsers: updateData.adminUsers,
      adminUsersCount: updateData.adminUsers.length
    });

    updateData.adminUsers.forEach((admin, index) => {
      if (!admin.id || !admin.email || !admin.name) {
        console.error("❌ SchoolService: Validation - Invalid admin user", {
          adminIndex: index,
          admin,
          missingId: !admin.id,
          missingEmail: !admin.email,
          missingName: !admin.name
        });
        errors.push(`Admin user ${index + 1} is missing required fields`);
      }

      if (admin.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(admin.email)) {
        console.error("❌ SchoolService: Validation - Invalid admin email", {
          adminIndex: index,
          adminEmail: admin.email
        });
        errors.push(`Admin user ${index + 1} has invalid email format`);
      }
    });
  }

  const validationResult = {
    isValid: errors.length === 0,
    errors,
  };

  console.log("📊 SchoolService: Validation completed", {
    validationResult,
    errorsCount: errors.length
  });

  return validationResult;
};

/**
 * Hook to fetch all schools for a given user by Auth0 ID
 * @param auth0_id - The Auth0 ID of the user
 * @returns Object containing schools data, loading state, error, and refetch function
 */
export const useUserSchools = (auth0_id: string) => {
  console.log("🏫 SchoolService: useUserSchools called", {
    timestamp: new Date().toISOString(),
    auth0_id
  });

  nasaLog("DEBUG", "schoolService", `Fetching schools for user: ${auth0_id}`);

  const { data, loading, error, refetch } = useQuery(GET_USER_SCHOOLS, {
    variables: { auth0_id },
    fetchPolicy: "network-only",
    errorPolicy: "all", // Return both data and errors if partial success
    onError: (error) => {
      console.error("❌ SchoolService: useUserSchools GraphQL error", {
        timestamp: new Date().toISOString(),
        auth0_id,
        error
      });
      handleGraphQLError(error, "useUserSchools", { auth0_id });
    },
    onCompleted: (data) => {
      const schoolCount = data?.userByAuth0Id?.schools?.length || 0;
      console.log("✅ SchoolService: useUserSchools completed", {
        timestamp: new Date().toISOString(),
        auth0_id,
        schoolCount,
        schools: data?.userByAuth0Id?.schools
      });
      nasaLog("DEBUG", "schoolService", `Successfully fetched ${schoolCount} schools for user: ${auth0_id}`);
    },
  });

  // Enhanced error handling with retry logic
  const refetchWithRetry = async (retries = 3) => {
    console.log("🔄 SchoolService: refetchWithRetry called", {
      timestamp: new Date().toISOString(),
      auth0_id,
      retries
    });

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log("🔄 SchoolService: Refetch attempt", {
          attempt,
          retries,
          auth0_id
        });
        nasaLog("DEBUG", "schoolService", `Refetch attempt ${attempt} for user: ${auth0_id}`);
        const result = await refetch();
        console.log("✅ SchoolService: Refetch successful", {
          attempt,
          result
        });
        nasaLog("DEBUG", "schoolService", `Refetch successful on attempt ${attempt}`);
        return result;
      } catch (err) {
        console.error("❌ SchoolService: Refetch attempt failed", {
          attempt,
          retries,
          auth0_id,
          error: err
        });
        nasaLog("WARN", "schoolService", `Refetch attempt ${attempt} failed`, { 
          auth0_id, 
          attempt, 
          error: (err as Error).message 
        });
        
        if (attempt === retries) {
          throw err;
        }
        
        // Exponential backoff
        const waitTime = Math.pow(2, attempt) * 1000;
        console.log("⏱️ SchoolService: Waiting before retry", {
          waitTime,
          nextAttempt: attempt + 1
        });
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  };

  return {
    schools: (data?.userByAuth0Id?.schools as School[]) ?? [],
    loading,
    error: error ? handleGraphQLError(error, "useUserSchools", { auth0_id }) : null,
    refetch: refetchWithRetry,
    hasData: !!data?.userByAuth0Id?.schools,
  };
};

/**
 * Hook to update a school profile with enhanced error handling and validation
 * @returns Object containing update function, data, loading state, and error
 */
export const useUpdateSchoolProfile = () => {
  console.log("🏭 SchoolService: useUpdateSchoolProfile hook initialized", {
    timestamp: new Date().toISOString()
  });

  const [mutate, { data, loading, error }] = useMutation(UPDATE_SCHOOL, {
    errorPolicy: "all",
    onError: (error) => {
      console.error("❌ SchoolService: UPDATE_SCHOOL mutation error", {
        timestamp: new Date().toISOString(),
        error,
        errorMessage: error.message,
        graphQLErrors: error.graphQLErrors,
        networkError: error.networkError
      });
    },
    onCompleted: (data) => {
      console.log("✅ SchoolService: UPDATE_SCHOOL mutation completed", {
        timestamp: new Date().toISOString(),
        data,
        updatedSchool: data?.updateSchool
      });
    }
  });

  /**
   * Updates a school profile with comprehensive validation and error handling
   * @param updateData - The school update data
   * @returns Promise resolving to updated School object
   */
  const updateSchoolProfile = async (updateData: SchoolUpdateInput): Promise<School> => {
    console.log("🚀 SchoolService: updateSchoolProfile called", {
      timestamp: new Date().toISOString(),
      updateData,
      updateDataKeys: Object.keys(updateData),
      hasAdminUsers: !!updateData.adminUsers,
      adminUsersCount: updateData.adminUsers?.length || 0
    });

    nasaLog("INFO", "schoolService", `Attempting to update school profile`, { 
      schoolId: updateData.id,
      fields: Object.keys(updateData).filter(key => key !== 'id' && updateData[key as keyof SchoolUpdateInput] !== undefined)
    });

    try {
      // Validate input data
      console.log("🔍 SchoolService: Starting validation");
      const validation = validateUpdateData(updateData);
      
      if (!validation.isValid) {
        const validationError = new Error(`Validation failed: ${validation.errors.join(', ')}`);
        console.error("❌ SchoolService: Validation failed", {
          validationErrors: validation.errors,
          updateData
        });
        nasaLog("WARN", "schoolService", "School update validation failed", {
          schoolId: updateData.id,
          validationErrors: validation.errors,
        });
        throw validationError;
      }

      console.log("✅ SchoolService: Validation passed, preparing mutation variables");

      // Prepare mutation variables - FIXED: Include adminUsers
      const mutationVariables = {
        id: updateData.id,
        schoolName: updateData.name,  // Map name → schoolName
        email: updateData.email,
        phone: updateData.phone,
        address: updateData.address,
        logoUri: updateData.logoUri,
        theme: updateData.theme,
        adminUsers: updateData.adminUsers, // FIX: Include adminUsers in mutation
      };

      console.log("📤 SchoolService: Prepared mutation variables", {
        mutationVariables,
        hasAdminUsers: !!mutationVariables.adminUsers,
        adminUsersCount: mutationVariables.adminUsers?.length || 0,
        adminUsersData: mutationVariables.adminUsers
      });

      nasaLog("DEBUG", "schoolService", "Attempting to update school with data:", mutationVariables);

      console.log("🚀 SchoolService: Executing GraphQL mutation");
      const response = await mutate({
        variables: mutationVariables,
      });

      console.log("📨 SchoolService: Mutation response received", {
        timestamp: new Date().toISOString(),
        response,
        hasData: !!response.data,
        hasUpdateSchool: !!response.data?.updateSchool,
        updatedSchoolData: response.data?.updateSchool
      });

      nasaLog("DEBUG", "schoolService", "Update response:", response);

      if (!response.data || !response.data.updateSchool) {
        const noDataError = new Error("No data returned from update operation");
        console.error("❌ SchoolService: No data in mutation response", {
          response,
          responseData: response.data
        });
        nasaLog("ERROR", "schoolService", "Update mutation returned no data", {
          schoolId: updateData.id,
          response: response,
        });
        throw noDataError;
      }

      console.log("✅ SchoolService: Update successful", {
        timestamp: new Date().toISOString(),
        schoolId: updateData.id,
        updatedSchool: response.data.updateSchool,
        updatedAdminUsers: response.data.updateSchool.adminUsers
      });

      nasaLog("DEBUG", "schoolService", `Successfully updated school profile`, {
        schoolId: updateData.id,
        updatedSchoolName: response.data.updateSchool.schoolName,
        updatedAdminUsersCount: response.data.updateSchool.adminUsers?.length || 0,
      });

      return response.data.updateSchool as School;

    } catch (err: any) {
      console.error("❌ SchoolService: updateSchoolProfile error caught", {
        timestamp: new Date().toISOString(),
        error: err,
        errorMessage: err.message,
        errorType: err.constructor.name,
        updateData,
        schoolId: updateData.id
      });

      // Enhanced error handling with different error types
      if (err instanceof ApolloError) {
        console.error("❌ SchoolService: Apollo Error detected", {
          apolloError: err,
          graphQLErrors: err.graphQLErrors,
          networkError: err.networkError
        });
        const errorMessage = handleGraphQLError(err, "useUpdateSchoolProfile", {
          schoolId: updateData.id,
          updateData,
        });
        throw new Error(errorMessage);
      }

      // Handle validation errors
      if (err.message?.includes('Validation failed')) {
        console.error("❌ SchoolService: Validation error", {
          validationError: err.message
        });
        throw err;
      }

      // Handle network timeouts
      if (err.message?.includes('timeout') || err.code === 'NETWORK_ERROR') {
        console.error("❌ SchoolService: Network timeout", {
          errorMessage: err.message,
          errorCode: err.code
        });
        nasaLog("ERROR", "schoolService", "Network timeout during school update", {
          schoolId: updateData.id,
          error: err.message,
        });
        throw new Error("Request timed out. Please check your connection and try again.");
      }

      // Handle server errors (5xx)
      if (err.message?.includes('500') || err.message?.includes('Internal Server Error')) {
        console.error("❌ SchoolService: Server error", {
          errorMessage: err.message
        });
        nasaLog("ERROR", "schoolService", "Server error during school update", {
          schoolId: updateData.id,
          error: err.message,
        });
        throw new Error("Server error occurred. Please try again later.");
      }

      // Generic error handling
      console.error("❌ SchoolService: Unexpected error", {
        error: err,
        errorMessage: err.message,
        errorStack: err.stack,
        updateData
      });
      nasaLog("ERROR", "schoolService", `Unexpected error during school update: ${err.message}`, {
        schoolId: updateData.id,
        operation: "useUpdateSchoolProfile",
        errorType: err.constructor.name,
        fullError: JSON.stringify(err, Object.getOwnPropertyNames(err)),
      });

      throw new Error(err.message || "An unexpected error occurred while updating the school profile");
    }
  };

  console.log("🏭 SchoolService: useUpdateSchoolProfile hook setup complete", {
    hasData: !!data,
    loading,
    hasError: !!error
  });

  return { 
    updateSchoolProfile, 
    data, 
    loading, 
    error: error ? handleGraphQLError(error, "useUpdateSchoolProfile") : null,
    isSuccess: !!data?.updateSchool,
  };
};
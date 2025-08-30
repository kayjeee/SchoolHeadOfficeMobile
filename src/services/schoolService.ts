// src/services/schoolService.ts
import { useQuery, useMutation, ApolloError } from "@apollo/client";
import { GET_USER_SCHOOLS } from "../graphql/queries/school.queries";
import { UPDATE_SCHOOL } from "../graphql/mutations/school.mutations";
import { School, SchoolUpdateInput } from "../types/School";
import { nasaLog } from "../../auth/nasaLogger";

/**
 * @fileoverview School Service
 * @description Provides hooks and utilities for school-related operations.
 *              Includes comprehensive error handling and logging following NASA standards.
 */

/**
 * Enhanced error handler for GraphQL operations
 */
const handleGraphQLError = (error: ApolloError, operation: string, context?: Record<string, any>) => {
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
  const errors: string[] = [];

  if (!updateData.id) {
    errors.push("School ID is required");
  }

  if (updateData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)) {
    errors.push("Invalid email format");
  }

  if (updateData.phone && !/^\+?[\d\s\-\(\)]{10,}$/.test(updateData.phone)) {
    errors.push("Invalid phone number format");
  }

  if (updateData.name && updateData.name.trim().length < 2) {
    errors.push("School name must be at least 2 characters long");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Hook to fetch all schools for a given user by Auth0 ID
 * @param auth0_id - The Auth0 ID of the user
 * @returns Object containing schools data, loading state, error, and refetch function
 */
export const useUserSchools = (auth0_id: string) => {
  nasaLog("DEBUG", "schoolService", `Fetching schools for user: ${auth0_id}`);

  const { data, loading, error, refetch } = useQuery(GET_USER_SCHOOLS, {
    variables: { auth0_id },
    fetchPolicy: "network-only",
    errorPolicy: "all", // Return both data and errors if partial success
    onError: (error) => {
      handleGraphQLError(error, "useUserSchools", { auth0_id });
    },
    onCompleted: (data) => {
      const schoolCount = data?.userByAuth0Id?.schools?.length || 0;
      nasaLog("DEBUG", "schoolService", `Successfully fetched ${schoolCount} schools for user: ${auth0_id}`);
    },
  });

  // Enhanced error handling with retry logic
  const refetchWithRetry = async (retries = 3) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        nasaLog("DEBUG", "schoolService", `Refetch attempt ${attempt} for user: ${auth0_id}`);
        const result = await refetch();
        nasaLog("DEBUG", "schoolService", `Refetch successful on attempt ${attempt}`);
        return result;
      } catch (err) {
        nasaLog("WARN", "schoolService", `Refetch attempt ${attempt} failed`, { 
          auth0_id, 
          attempt, 
          error: (err as Error).message 
        });
        
        if (attempt === retries) {
          throw err;
        }
        
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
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
  const [mutate, { data, loading, error }] = useMutation(UPDATE_SCHOOL, {
    errorPolicy: "all",
  });

  /**
   * Updates a school profile with comprehensive validation and error handling
   * @param updateData - The school update data
   * @returns Promise resolving to updated School object
   */
  const updateSchoolProfile = async (updateData: SchoolUpdateInput): Promise<School> => {
    nasaLog("INFO", "schoolService", `Attempting to update school profile`, { 
      schoolId: updateData.id,
      fields: Object.keys(updateData).filter(key => key !== 'id' && updateData[key as keyof SchoolUpdateInput] !== undefined)
    });

    try {
      // Validate input data
      const validation = validateUpdateData(updateData);
      if (!validation.isValid) {
        const validationError = new Error(`Validation failed: ${validation.errors.join(', ')}`);
        nasaLog("WARN", "schoolService", "School update validation failed", {
          schoolId: updateData.id,
          validationErrors: validation.errors,
        });
        throw validationError;
      }

      nasaLog("DEBUG", "schoolService", "Attempting to update school with data:", updateData);

      const response = await mutate({
        variables: {
          id: updateData.id,
          schoolName: updateData.name,  // Map name → schoolName
          email: updateData.email,
          phone: updateData.phone,
          address: updateData.address,
          logoUri: updateData.logoUri,
        },
      });

      nasaLog("DEBUG", "schoolService", "Update response:", response);

      if (!response.data || !response.data.updateSchool) {
        const noDataError = new Error("No data returned from update operation");
        nasaLog("ERROR", "schoolService", "Update mutation returned no data", {
          schoolId: updateData.id,
          response: response,
        });
        throw noDataError;
      }

      nasaLog("DEBUG", "schoolService", `Successfully updated school profile`, {
        schoolId: updateData.id,
        updatedSchoolName: response.data.updateSchool.schoolName,
      });

      return response.data.updateSchool as School;

    } catch (err: any) {
      // Enhanced error handling with different error types
      if (err instanceof ApolloError) {
        const errorMessage = handleGraphQLError(err, "useUpdateSchoolProfile", {
          schoolId: updateData.id,
          updateData,
        });
        throw new Error(errorMessage);
      }

      // Handle validation errors
      if (err.message?.includes('Validation failed')) {
        throw err;
      }

      // Handle network timeouts
      if (err.message?.includes('timeout') || err.code === 'NETWORK_ERROR') {
        nasaLog("ERROR", "schoolService", "Network timeout during school update", {
          schoolId: updateData.id,
          error: err.message,
        });
        throw new Error("Request timed out. Please check your connection and try again.");
      }

      // Handle server errors (5xx)
      if (err.message?.includes('500') || err.message?.includes('Internal Server Error')) {
        nasaLog("ERROR", "schoolService", "Server error during school update", {
          schoolId: updateData.id,
          error: err.message,
        });
        throw new Error("Server error occurred. Please try again later.");
      }

      // Generic error handling
      nasaLog("ERROR", "schoolService", `Unexpected error during school update: ${err.message}`, {
        schoolId: updateData.id,
        operation: "useUpdateSchoolProfile",
        errorType: err.constructor.name,
        fullError: JSON.stringify(err, Object.getOwnPropertyNames(err)),
      });

      throw new Error(err.message || "An unexpected error occurred while updating the school profile");
    }
  };

  return { 
    updateSchoolProfile, 
    data, 
    loading, 
    error: error ? handleGraphQLError(error, "useUpdateSchoolProfile") : null,
    isSuccess: !!data?.updateSchool,
  };
};
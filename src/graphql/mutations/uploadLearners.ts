// graphql/mutations/uploadLearners.ts
/**
 * @fileoverview uploadlearner GraphQL mutations
 * @description Defines GraphQL mutationsspecifically for uploading learners.
 * This mutationsis used by the UploadLearnersScreen.tsx
 * to handle both single learner entries and bulk uploads via Excel files,
 *  communicating with  GraphQL backend.
 */
import { gql } from '@apollo/client';

// ==================================================================================
// TYPE DEFINITIONS
// ==================================================================================
export interface UploadLearnersVariables {
  file: File | any; // ReactNativeFile or File object
  gradeId: string;
}

export interface SuccessfulLearner {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  gradeId: string;
  classId?: string;
  accessionNumber?: string;
}

export interface UploadLearnersResult {
  insertedCount: number;
  matchedCount: number;
  modifiedCount: number;
  skippedRows: number;
  errors?: string[];
  successfulLearners?: SuccessfulLearner[];
}

export interface UploadLearnersResponse {
  uploadLearners: UploadLearnersResult;
}

// ==================================================================================
// GRAPHQL MUTATION DEFINITION
// ==================================================================================
/**
 * GraphQL mutation for uploading learners via Excel file
 * 
 * @param file - The Excel file (.xlsx or .xls) containing learner data
 * @param gradeId - The ID of the grade to associate the learners with
 * 
 * @returns UploadLearnersResult containing counts and any errors
 */
export const UPLOAD_LEARNERS = gql`
  mutation UploadLearners($file: Upload!, $gradeId: ID!) {
    uploadLearners(file: $file, gradeId: $gradeId) {
      insertedCount
      matchedCount
      modifiedCount
      skippedRows
      errors
      successfulLearners {
        id: _id
        firstName
        lastName: surname # Map surname to lastName for frontend consistency
        email
        phoneNumber: cellPhoneNumber # Map cellPhoneNumber to phoneNumber
        gradeId
        classId
        accessionNumber # Include other relevant fields
      }
    }
  }
`;

// ==================================================================================
// MUTATION HOOK CONFIGURATION
// ==================================================================================
/**
 * Configuration options for the upload learners mutation
 */
export interface UploadLearnersMutationOptions {
  onCompleted?: (data: UploadLearnersResponse) => void;
  onError?: (error: any) => void;
  onLoading?: (loading: boolean) => void;
}

/**
 * Default error handler for upload learners mutation
 */
export const defaultUploadLearnersErrorHandler = (error: any): string => {
  if (error.networkError) {
    return 'Network error occurred. Please check your connection and try again.';
  }
  
  if (error.graphQLErrors && error.graphQLErrors.length > 0) {
    return error.graphQLErrors[0].message;
  }
  
  return error.message || 'An unexpected error occurred during upload.';
};

/**
 * Formats the upload result for display
 */
export const formatUploadResult = (result: UploadLearnersResult): string => {
  const { insertedCount, modifiedCount, skippedRows, errors } = result;
  
  let message = `✅ Upload complete: ${insertedCount} inserted`;
  
  if (modifiedCount > 0) {
    message += `, ${modifiedCount} updated`;
  }
  
  if (skippedRows > 0) {
    message += `, ${skippedRows} skipped`;
  }
  
  if (errors && errors.length > 0) {
    message += `, ${errors.length} errors`;
  }
  
  return message;
};

/**
 * Validates file before upload
 */
export const validateUploadFile = (file: any): { isValid: boolean; error?: string } => {
  if (!file) {
    return { isValid: false, error: 'No file selected' };
  }
  
  if (!file.name) {
    return { isValid: false, error: 'Invalid file selected' };
  }
  
  const allowedExtensions = ['.xlsx', '.xls'];
  const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  
  if (!allowedExtensions.includes(fileExtension)) {
    return { 
      isValid: false, 
      error: `Invalid file format. Please select an Excel file (${allowedExtensions.join(', ')})` 
    };
  }
  
  // Check file size (optional - adjust limit as needed)
  const maxFileSize = 10 * 1024 * 1024; // 10MB
  if (file.size && file.size > maxFileSize) {
    return { 
      isValid: false, 
      error: 'File size too large. Please select a file smaller than 10MB' 
    };
  }
  
  return { isValid: true };
};

// ==================================================================================
// UTILITY FUNCTIONS
// ==================================================================================
/**
 * Prepares file object for GraphQL upload
 */
export const prepareFileForUpload = (fileUri: string, fileName: string, fileType: string, fileSize?: number) => {
  return {
    uri: fileUri,
    name: fileName,
    type: fileType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    size: fileSize,
  };
};

/**
 * Extracts meaningful error messages from GraphQL errors
 */
export const extractUploadErrors = (error: any): string[] => {
  const errors: string[] = [];
  
  if (error.graphQLErrors) {
    error.graphQLErrors.forEach((graphQLError: any) => {
      errors.push(graphQLError.message);
    });
  }
  
  if (error.networkError) {
    errors.push('Network error: Please check your internet connection');
  }
  
  if (errors.length === 0) {
    errors.push(error.message || 'Unknown error occurred');
  }
  
  return errors;
};
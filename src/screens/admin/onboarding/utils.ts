/**
 * @fileoverview Utility Functions for Admin Onboarding System
 * 
 * This file contains utility functions, helpers, and common operations
 * used throughout the admin onboarding navigation system. These utilities
 * provide reusable functionality for validation, formatting, data processing,
 * and other common tasks.
 * 
 * All functions follow NASA software development standards for reliability,
 * maintainability, and comprehensive error handling.
 * 
 * @author Admin Onboarding Team
 * @version 1.0.0
 * @since 2024-01-01
 * 
 * @requires react-native
 */

import {
  Grade,
  Learner,
  SMSProvider,
  MessageTemplate,
  InvitationStatus,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  CSVParseResult,
  AppError,
  ErrorSeverity,
  ONBOARDING_CONSTANTS,
  InvitationStatusType,
  ValidationSeverity,
} from './types';

/**
 * Validation Utilities
 * 
 * Collection of functions for validating user input and data integrity
 */
export const ValidationUtils = {
  /**
   * Validates an email address format
   * 
   * @param {string} email - Email address to validate
   * @returns {boolean} True if email format is valid
   * 
   * @example
   * ValidationUtils.isValidEmail('user@example.com') // returns true
   * ValidationUtils.isValidEmail('invalid-email') // returns false
   */
  isValidEmail: (email: string): boolean => {
    if (!email || typeof email !== 'string') return false;
    return ONBOARDING_CONSTANTS.EMAIL_REGEX.test(email.trim());
  },

  /**
   * Validates a phone number format
   * 
   * Supports international formats with optional country codes
   * 
   * @param {string} phone - Phone number to validate
   * @returns {boolean} True if phone number format is valid
   * 
   * @example
   * ValidationUtils.isValidPhoneNumber('+1234567890') // returns true
   * ValidationUtils.isValidPhoneNumber('123-456-7890') // returns true
   * ValidationUtils.isValidPhoneNumber('invalid') // returns false
   */
  isValidPhoneNumber: (phone: string): boolean => {
    if (!phone || typeof phone !== 'string') return false;
    
    // Remove common formatting characters
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    return ONBOARDING_CONSTANTS.PHONE_REGEX.test(cleanPhone);
  },

  /**
   * Validates a grade name
   * 
   * @param {string} name - Grade name to validate
   * @param {Grade[]} existingGrades - Array of existing grades to check for duplicates
   * @returns {string | null} Error message or null if valid
   */
  validateGradeName: (name: string, existingGrades: Grade[] = []): string | null => {
    if (!name || typeof name !== 'string') {
      return 'Grade name is required';
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      return 'Grade name must be at least 2 characters long';
    }

    if (trimmedName.length > ONBOARDING_CONSTANTS.MAX_GRADE_NAME_LENGTH) {
      return `Grade name must be less than ${ONBOARDING_CONSTANTS.MAX_GRADE_NAME_LENGTH} characters`;
    }

    // Check for invalid characters
    const invalidChars = /[<>\"'&]/;
    if (invalidChars.test(trimmedName)) {
      return 'Grade name contains invalid characters';
    }

    // Check for duplicates
    const isDuplicate = existingGrades.some(
      grade => grade.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
      return 'A grade with this name already exists';
    }

    return null;
  },

  /**
   * Validates learner data
   * 
   * @param {Partial<Learner>} learner - Learner data to validate
   * @param {Learner[]} existingLearners - Array of existing learners
   * @returns {ValidationError[]} Array of validation errors
   */
  validateLearner: (
    learner: Partial<Learner>,
    existingLearners: Learner[] = []
  ): ValidationError[] => {
    const errors: ValidationError[] = [];

    // First name validation
    if (!learner.firstName?.trim()) {
      errors.push({
        row: 0,
        field: 'firstName',
        message: 'First name is required',
        severity: ValidationSeverity.CRITICAL,
      });
    } else if (learner.firstName.length > ONBOARDING_CONSTANTS.MAX_LEARNER_NAME_LENGTH) {
      errors.push({
        row: 0,
        field: 'firstName',
        message: `First name must be less than ${ONBOARDING_CONSTANTS.MAX_LEARNER_NAME_LENGTH} characters`,
        severity: ValidationSeverity.HIGH,
      });
    }

    // Last name validation
    if (!learner.lastName?.trim()) {
      errors.push({
        row: 0,
        field: 'lastName',
        message: 'Last name is required',
        severity: ValidationSeverity.CRITICAL,
      });
    } else if (learner.lastName.length > ONBOARDING_CONSTANTS.MAX_LEARNER_NAME_LENGTH) {
      errors.push({
        row: 0,
        field: 'lastName',
        message: `Last name must be less than ${ONBOARDING_CONSTANTS.MAX_LEARNER_NAME_LENGTH} characters`,
        severity: ValidationSeverity.HIGH,
      });
    }

    // Email validation
    if (!learner.email?.trim()) {
      errors.push({
        row: 0,
        field: 'email',
        message: 'Email address is required',
        severity: ValidationSeverity.CRITICAL,
      });
    } else if (!ValidationUtils.isValidEmail(learner.email)) {
      errors.push({
        row: 0,
        field: 'email',
        message: 'Please enter a valid email address',
        severity: ValidationSeverity.HIGH,
        suggestion: 'Use format: user@domain.com',
      });
    } else {
      // Check for duplicate email
      const isDuplicateEmail = existingLearners.some(
        existing => existing.email.toLowerCase() === learner.email!.toLowerCase()
      );

      if (isDuplicateEmail) {
        errors.push({
          row: 0,
          field: 'email',
          message: 'A learner with this email address already exists',
          severity: ValidationSeverity.HIGH,
        });
      }
    }

    // Phone number validation (optional field)
    if (learner.phoneNumber && !ValidationUtils.isValidPhoneNumber(learner.phoneNumber)) {
      errors.push({
        row: 0,
        field: 'phoneNumber',
        message: 'Please enter a valid phone number',
        severity: ValidationSeverity.MEDIUM,
        suggestion: 'Use international format: +1234567890',
      });
    }

    // Grade ID validation
    if (!learner.gradeId) {
      errors.push({
        row: 0,
        field: 'gradeId',
        message: 'Grade assignment is required',
        severity: ValidationSeverity.CRITICAL,
      });
    }

    return errors;
  },

  /**
   * Validates SMS message content
   * 
   * @param {string} message - Message content to validate
   * @param {SMSProvider} provider - SMS provider with length limits
   * @returns {string[]} Array of validation error messages
   */
  validateSMSMessage: (message: string, provider?: SMSProvider): string[] => {
    const errors: string[] = [];

    if (!message || !message.trim()) {
      errors.push('Message content is required');
      return errors;
    }

    if (provider && message.length > provider.maxMessageLength) {
      errors.push(
        `Message exceeds maximum length of ${provider.maxMessageLength} characters`
      );
    }

    // Check for potentially problematic characters
    const problematicChars = /[^\x00-\x7F]/g;
    if (problematicChars.test(message)) {
      errors.push(
        'Message contains non-ASCII characters that may increase SMS costs'
      );
    }

    return errors;
  },
};

/**
 * Formatting Utilities
 * 
 * Collection of functions for formatting data for display
 */
export const FormatUtils = {
  /**
   * Formats a phone number for display
   * 
   * @param {string} phone - Raw phone number
   * @returns {string} Formatted phone number
   * 
   * @example
   * FormatUtils.formatPhoneNumber('+1234567890') // returns '+1 (234) 567-8900'
   */
  formatPhoneNumber: (phone: string): string => {
    if (!phone) return '';

    // Remove all non-digit characters except +
    const cleaned = phone.replace(/[^\d+]/g, '');

    // Handle international format
    if (cleaned.startsWith('+1') && cleaned.length === 12) {
      const country = cleaned.slice(0, 2);
      const area = cleaned.slice(2, 5);
      const first = cleaned.slice(5, 8);
      const second = cleaned.slice(8, 12);
      return `${country} (${area}) ${first}-${second}`;
    }

    // Handle US format without country code
    if (cleaned.length === 10) {
      const area = cleaned.slice(0, 3);
      const first = cleaned.slice(3, 6);
      const second = cleaned.slice(6, 10);
      return `(${area}) ${first}-${second}`;
    }

    // Return as-is if format not recognized
    return phone;
  },

  /**
   * Formats a name for display (proper case)
   * 
   * @param {string} name - Raw name string
   * @returns {string} Formatted name
   * 
   * @example
   * FormatUtils.formatName('john doe') // returns 'John Doe'
   */
  formatName: (name: string): string => {
    if (!name || typeof name !== 'string') return '';

    return name
      .trim()
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  },

  /**
   * Formats currency amount
   * 
   * @param {number} amount - Amount in dollars
   * @param {string} currency - Currency code (default: 'USD')
   * @returns {string} Formatted currency string
   * 
   * @example
   * FormatUtils.formatCurrency(12.34) // returns '$12.34'
   */
  formatCurrency: (amount: number, currency: string = 'USD'): string => {
    if (typeof amount !== 'number' || isNaN(amount)) return '$0.00';

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(amount);
  },

  /**
   * Formats a date for display
   * 
   * @param {Date | string} date - Date to format
   * @param {string} format - Format type ('short', 'long', 'time')
   * @returns {string} Formatted date string
   */
  formatDate: (
    date: Date | string,
    format: 'short' | 'long' | 'time' = 'short'
  ): string => {
    if (!date) return '';

    const dateObj = typeof date === 'string' ? new Date(date) : date;

    if (isNaN(dateObj.getTime())) return '';

    const options: Intl.DateTimeFormatOptions = {};

    switch (format) {
      case 'short':
        options.year = 'numeric';
        options.month = 'short';
        options.day = 'numeric';
        break;
      case 'long':
        options.year = 'numeric';
        options.month = 'long';
        options.day = 'numeric';
        options.weekday = 'long';
        break;
      case 'time':
        options.hour = 'numeric';
        options.minute = '2-digit';
        options.hour12 = true;
        break;
    }

    return new Intl.DateTimeFormat('en-US', options).format(dateObj);
  },

  /**
   * Formats file size in human-readable format
   * 
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted file size
   * 
   * @example
   * FormatUtils.formatFileSize(1024) // returns '1.0 KB'
   */
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  },
};

/**
 * Data Processing Utilities
 * 
 * Collection of functions for processing and transforming data
 */
export const DataUtils = {
  /**
   * Generates a unique ID
   * 
   * @param {string} prefix - Optional prefix for the ID
   * @returns {string} Unique identifier
   * 
   * @example
   * DataUtils.generateId('user') // returns 'user_1640995200000_abc123'
   */
  generateId: (prefix: string = 'id'): string => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${prefix}_${timestamp}_${random}`;
  },

  /**
   * Deep clones an object
   * 
   * @param {T} obj - Object to clone
   * @returns {T} Deep cloned object
   */
  deepClone: <T>(obj: T): T => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
    if (obj instanceof Array) return obj.map(item => DataUtils.deepClone(item)) as unknown as T;
    
    const cloned = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = DataUtils.deepClone(obj[key]);
      }
    }
    return cloned;
  },

  /**
   * Sorts grades by order
   * 
   * @param {Grade[]} grades - Array of grades to sort
   * @returns {Grade[]} Sorted grades array
   */
  sortGradesByOrder: (grades: Grade[]): Grade[] => {
    return [...grades].sort((a, b) => a.order - b.order);
  },

  /**
   * Groups learners by grade
   * 
   * @param {Learner[]} learners - Array of learners
   * @param {Grade[]} grades - Array of grades
   * @returns {Record<string, Learner[]>} Learners grouped by grade name
   */
  groupLearnersByGrade: (
    learners: Learner[],
    grades: Grade[]
  ): Record<string, Learner[]> => {
    const gradeMap = grades.reduce((map, grade) => {
      map[grade.id] = grade.name;
      return map;
    }, {} as Record<string, string>);

    return learners.reduce((groups, learner) => {
      const gradeName = gradeMap[learner.gradeId] || 'Unknown Grade';
      if (!groups[gradeName]) {
        groups[gradeName] = [];
      }
      groups[gradeName].push(learner);
      return groups;
    }, {} as Record<string, Learner[]>);
  },

  /**
   * Calculates invitation statistics
   * 
   * @param {InvitationStatus[]} invitations - Array of invitation statuses
   * @returns {Record<string, number>} Statistics object
   */
  calculateInvitationStats: (
    invitations: InvitationStatus[]
  ): Record<string, number> => {
    return invitations.reduce(
      (stats, invitation) => {
        stats.total++;
        stats[invitation.status]++;
        return stats;
      },
      {
        total: 0,
        [InvitationStatusType.PENDING]: 0,
        [InvitationStatusType.SENT]: 0,
        [InvitationStatusType.DELIVERED]: 0,
        [InvitationStatusType.FAILED]: 0,
        [InvitationStatusType.SKIPPED]: 0,
        [InvitationStatusType.BOUNCED]: 0,
      }
    );
  },

  /**
   * Filters array by search term
   * 
   * @param {T[]} items - Array to filter
   * @param {string} searchTerm - Search term
   * @param {(keyof T)[]} searchFields - Fields to search in
   * @returns {T[]} Filtered array
   */
  filterBySearch: <T extends Record<string, any>>(
    items: T[],
    searchTerm: string,
    searchFields: (keyof T)[]
  ): T[] => {
    if (!searchTerm.trim()) return items;

    const term = searchTerm.toLowerCase();
    return items.filter(item =>
      searchFields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(term);
      })
    );
  },
};

/**
 * CSV Processing Utilities
 * 
 * Collection of functions for processing CSV data
 */
export const CSVUtils = {
  /**
   * Parses CSV content into structured data
   * 
   * @param {string} csvContent - Raw CSV content
   * @param {Grade[]} availableGrades - Available grades for mapping
   * @returns {CSVParseResult} Parsing results
   */
  parseCSVContent: (csvContent: string, availableGrades: Grade[]): CSVParseResult => {
    try {
      const lines = csvContent.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        return {
          data: [],
          errors: ['CSV file must contain at least a header row and one data row'],
          totalRows: 0,
          headers: [],
          fileSize: csvContent.length,
          parsedAt: new Date(),
        };
      }

      // Parse header row
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

      // Expected headers
      const requiredHeaders = ['firstname', 'lastname', 'email'];
      const optionalHeaders = ['phone', 'grade', 'studentid', 'notes'];

      // Check for required headers
      const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
      if (missingHeaders.length > 0) {
        return {
          data: [],
          errors: [`Missing required headers: ${missingHeaders.join(', ')}`],
          totalRows: lines.length - 1,
          headers,
          fileSize: csvContent.length,
          parsedAt: new Date(),
        };
      }

      // Parse data rows
      const data: Partial<Learner>[] = [];
      const errors: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());

        if (values.length !== headers.length) {
          errors.push(`Row ${i + 1}: Column count mismatch`);
          continue;
        }

        const learner: Partial<Learner> = {};

        headers.forEach((header, index) => {
          const value = values[index];

          switch (header) {
            case 'firstname':
              learner.firstName = value;
              break;
            case 'lastname':
              learner.lastName = value;
              break;
            case 'email':
              learner.email = value;
              break;
            case 'phone':
              learner.phoneNumber = value;
              break;
            case 'grade':
              // Find grade by name
              const grade = availableGrades.find(g =>
                g.name.toLowerCase() === value.toLowerCase()
              );
              learner.gradeId = grade?.id || availableGrades[0]?.id || '';
              break;
            case 'studentid':
              learner.studentId = value;
              break;
            case 'notes':
              learner.notes = value;
              break;
          }
        });

        data.push(learner);
      }

      return {
        data,
        errors,
        totalRows: lines.length - 1,
        headers,
        fileSize: csvContent.length,
        parsedAt: new Date(),
      };

    } catch (error) {
      return {
        data: [],
        errors: ['Failed to parse CSV file. Please check the file format.'],
        totalRows: 0,
        headers: [],
        fileSize: csvContent.length,
        parsedAt: new Date(),
      };
    }
  },

  /**
   * Validates CSV data
   * 
   * @param {Partial<Learner>[]} data - Parsed CSV data
   * @param {Learner[]} existingLearners - Existing learners for duplicate checking
   * @returns {ValidationResult} Validation results
   */
  validateCSVData: (
    data: Partial<Learner>[],
    existingLearners: Learner[] = []
  ): ValidationResult => {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    let validRecords = 0;
    let invalidRecords = 0;

    data.forEach((learner, index) => {
      const rowNumber = index + 2; // +2 because CSV rows start at 2 (after header)
      const learnerErrors = ValidationUtils.validateLearner(learner, existingLearners);

      if (learnerErrors.length === 0) {
        validRecords++;

        // Check for warnings
        if (!learner.phoneNumber) {
          warnings.push({
            row: rowNumber,
            field: 'phoneNumber',
            message: 'No phone number provided',
            impact: 'SMS invites will not be available for this learner',
          });
        }
      } else {
        invalidRecords++;
        learnerErrors.forEach(error => {
          errors.push({
            ...error,
            row: rowNumber,
          });
        });
      }
    });

    return {
      isValid: invalidRecords === 0,
      errors,
      warnings,
      validRecords,
      invalidRecords,
      validatedAt: new Date(),
    };
  },
};

/**
 * Error Handling Utilities
 * 
 * Collection of functions for error handling and logging
 */
export const ErrorUtils = {
  /**
   * Creates a standardized error object
   * 
   * @param {string} code - Error code
   * @param {string} message - Error message
   * @param {ErrorSeverity} severity - Error severity
   * @param {string} context - Context where error occurred
   * @param {string} details - Additional details
   * @returns {AppError} Standardized error object
   */
  createError: (
    code: string,
    message: string,
    severity: ErrorSeverity = ErrorSeverity.ERROR,
    context?: string,
    details?: string
  ): AppError => {
    return {
      code,
      message,
      severity,
      context,
      details,
      timestamp: new Date(),
      stack: __DEV__ ? new Error().stack : undefined,
    };
  },

  /**
   * Logs error to console (development) or error reporting service (production)
   * 
   * @param {AppError} error - Error to log
   */
  logError: (error: AppError): void => {
    if (__DEV__) {
      console.error('App Error:', {
        code: error.code,
        message: error.message,
        severity: error.severity,
        context: error.context,
        details: error.details,
        timestamp: error.timestamp,
        stack: error.stack,
      });
    } else {
      // In production, you would send to error reporting service
      // Example: Sentry, Bugsnag, etc.
    }
  },

  /**
   * Handles async operation errors
   * 
   * @param {Promise<T>} promise - Promise to handle
   * @param {string} context - Context for error reporting
   * @returns {Promise<[T | null, AppError | null]>} Tuple of result and error
   */
  handleAsync: async <T>(
    promise: Promise<T>,
    context: string
  ): Promise<[T | null, AppError | null]> => {
    try {
      const result = await promise;
      return [result, null];
    } catch (error) {
      const appError = ErrorUtils.createError(
        'ASYNC_ERROR',
        error instanceof Error ? error.message : 'Unknown error occurred',
        ErrorSeverity.ERROR,
        context,
        error instanceof Error ? error.stack : undefined
      );

      ErrorUtils.logError(appError);
      return [null, appError];
    }
  },
};

/**
 * Message Template Utilities
 * 
 * Collection of functions for processing message templates
 */
export const MessageUtils = {
  /**
   * Processes message template with placeholder replacement
   * 
   * @param {string} template - Message template with placeholders
   * @param {Record<string, string>} values - Values to replace placeholders
   * @returns {string} Processed message
   * 
   * @example
   * MessageUtils.processTemplate(
   *   'Hello {FIRST_NAME}, welcome to {SCHOOL_NAME}!',
   *   { FIRST_NAME: 'John', SCHOOL_NAME: 'ABC School' }
   * ) // returns 'Hello John, welcome to ABC School!'
   */
  processTemplate: (
    template: string,
    values: Record<string, string>
  ): string => {
    let processedMessage = template;

    Object.entries(values).forEach(([placeholder, value]) => {
      const regex = new RegExp(`{${placeholder}}`, 'g');
      processedMessage = processedMessage.replace(regex, value || '');
    });

    return processedMessage;
  },

  /**
   * Extracts placeholders from a message template
   * 
   * @param {string} template - Message template
   * @returns {string[]} Array of placeholder names
   * 
   * @example
   * MessageUtils.extractPlaceholders('Hello {FIRST_NAME} from {SCHOOL_NAME}!')
   * // returns ['FIRST_NAME', 'SCHOOL_NAME']
   */
  extractPlaceholders: (template: string): string[] => {
    const matches = template.match(/{([^}]+)}/g);
    if (!matches) return [];

    return matches.map(match => match.slice(1, -1)); // Remove { and }
  },

  /**
   * Estimates SMS segment count
   * 
   * @param {string} message - SMS message content
   * @returns {number} Number of SMS segments
   */
  estimateSMSSegments: (message: string): number => {
    if (!message) return 0;

    // GSM 7-bit encoding can fit 160 characters per segment
    // Unicode (UCS-2) encoding can fit 70 characters per segment
    const hasUnicode = /[^\x00-\x7F]/.test(message);
    const maxLength = hasUnicode ? 70 : 160;
    const concatenatedMaxLength = hasUnicode ? 67 : 153; // Account for concatenation headers

    if (message.length <= maxLength) {
      return 1;
    }

    return Math.ceil(message.length / concatenatedMaxLength);
  },
};

/**
 * Accessibility Utilities
 * 
 * Collection of functions for accessibility support
 */
export const AccessibilityUtils = {
  /**
   * Creates accessibility label for screen readers
   * 
   * @param {string} label - Base label
   * @param {string} hint - Additional hint
   * @param {string} value - Current value
   * @returns {string} Complete accessibility label
   */
  createAccessibilityLabel: (
    label: string,
    hint?: string,
    value?: string
  ): string => {
    let accessibilityLabel = label;

    if (value) {
      accessibilityLabel += `, current value: ${value}`;
    }

    if (hint) {
      accessibilityLabel += `, ${hint}`;
    }

    return accessibilityLabel;
  },

  /**
   * Announces message to screen readers
   * 
   * @param {string} message - Message to announce
   * @param {boolean} isScreenReaderEnabled - Whether screen reader is active
   */
  announceToScreenReader: (
    message: string,
    isScreenReaderEnabled: boolean
  ): void => {
    if (isScreenReaderEnabled && message) {
      // In React Native, you would use AccessibilityInfo.announceForAccessibility
      // This is a placeholder for the actual implementation
      console.log('Screen reader announcement:', message);
    }
  },
};

/**
 * Performance Utilities
 * 
 * Collection of functions for performance optimization
 */
export const PerformanceUtils = {
  /**
   * Debounces a function call
   * 
   * @param {Function} func - Function to debounce
   * @param {number} delay - Delay in milliseconds
   * @returns {Function} Debounced function
   */
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: NodeJS.Timeout;

    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  },

  /**
   * Throttles a function call
   * 
   * @param {Function} func - Function to throttle
   * @param {number} limit - Time limit in milliseconds
   * @returns {Function} Throttled function
   */
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean;

    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  /**
   * Chunks array into smaller arrays
   * 
   * @param {T[]} array - Array to chunk
   * @param {number} size - Chunk size
   * @returns {T[][]} Array of chunks
   */
  chunkArray: <T>(array: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  },
};

/**
 * Export all utilities as a single object for convenience
 */
export const OnboardingUtils = {
  Validation: ValidationUtils,
  Format: FormatUtils,
  Data: DataUtils,
  CSV: CSVUtils,
  Error: ErrorUtils,
  Message: MessageUtils,
  Accessibility: AccessibilityUtils,
  Performance: PerformanceUtils,
} as const;


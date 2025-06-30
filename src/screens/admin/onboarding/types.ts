/**
 * @fileoverview Shared Types and Interfaces for Admin Onboarding System
 * 
 * This file contains all shared type definitions, interfaces, and enumerations
 * used throughout the admin onboarding navigation system. It provides a
 * centralized location for type safety and consistency across all components.
 * 
 * The types defined here follow NASA software development standards for
 * reliability, maintainability, and clear documentation.
 * 
 * @author Admin Onboarding Team
 * @version 1.0.0
 * @since 2024-01-01
 * 
 * @requires react-native
 */

/**
 * Base interface for all entities with unique identifiers
 * 
 * @interface BaseEntity
 */
export interface BaseEntity {
  /** Unique identifier for the entity */
  id: string;
  /** Timestamp when entity was created */
  createdAt: Date;
  /** Timestamp when entity was last updated */
  updatedAt?: Date;
  /** Flag indicating if entity is currently active */
  isActive: boolean;
}

/**
 * Interface defining the structure of a grade level
 * 
 * @interface Grade
 * @extends BaseEntity
 */
export interface Grade extends BaseEntity {
  /** Display name of the grade (e.g., "Grade 1", "Freshman") */
  name: string;
  /** Optional description of the grade level */
  description?: string;
  /** Numerical order for sorting (1, 2, 3, etc.) */
  order: number;
  /** Academic year or term this grade belongs to */
  academicYear?: string;
  /** Maximum number of students allowed in this grade */
  maxStudents?: number;
  /** Color code for UI representation */
  colorCode?: string;
}

/**
 * Interface defining the structure of a learner record
 * 
 * @interface Learner
 * @extends BaseEntity
 */
export interface Learner extends BaseEntity {
  /** First name of the learner */
  firstName: string;
  /** Last name of the learner */
  lastName: string;
  /** Email address for communication */
  email: string;
  /** Phone number for SMS invitations */
  phoneNumber?: string;
  /** Assigned grade ID */
  gradeId: string;
  /** Date of birth (ISO string format) */
  dateOfBirth?: string;
  /** Student ID number */
  studentId?: string;
  /** Additional notes or comments */
  notes?: string;
  /** Profile image URL */
  profileImageUrl?: string;
  /** Emergency contact information */
  emergencyContact?: EmergencyContact;
  /** Academic status */
  academicStatus: AcademicStatus;
  /** Enrollment date */
  enrollmentDate: Date;
}

/**
 * Interface for emergency contact information
 * 
 * @interface EmergencyContact
 */
export interface EmergencyContact {
  /** Contact person's full name */
  name: string;
  /** Relationship to learner */
  relationship: string;
  /** Primary phone number */
  phoneNumber: string;
  /** Alternative phone number */
  alternatePhoneNumber?: string;
  /** Email address */
  email?: string;
}

/**
 * Enumeration for academic status
 */
export enum AcademicStatus {
  ENROLLED = 'enrolled',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
  GRADUATED = 'graduated',
  WITHDRAWN = 'withdrawn',
}

/**
 * Interface defining SMS provider configuration
 * 
 * @interface SMSProvider
 */
export interface SMSProvider {
  /** Unique identifier for the provider */
  id: string;
  /** Display name of the provider */
  name: string;
  /** Brief description of the provider */
  description: string;
  /** Cost per SMS in USD */
  costPerSMS: number;
  /** Maximum message length in characters */
  maxMessageLength: number;
  /** Supported countries/regions */
  supportedRegions: string[];
  /** Reliability rating (1-5 stars) */
  reliability: number;
  /** Setup complexity level */
  setupComplexity: SetupComplexity;
  /** Whether provider is currently available */
  isAvailable: boolean;
  /** Provider logo/icon identifier */
  iconName: string;
  /** API configuration requirements */
  apiConfig: SMSProviderConfig;
}

/**
 * Enumeration for setup complexity levels
 */
export enum SetupComplexity {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
}

/**
 * Interface for SMS provider API configuration
 * 
 * @interface SMSProviderConfig
 */
export interface SMSProviderConfig {
  /** Required API key fields */
  requiredKeys: string[];
  /** Optional configuration fields */
  optionalKeys?: string[];
  /** Base API URL */
  baseUrl: string;
  /** Authentication method */
  authMethod: 'api_key' | 'oauth' | 'basic_auth';
  /** Rate limiting information */
  rateLimit?: RateLimit;
}

/**
 * Interface for rate limiting configuration
 * 
 * @interface RateLimit
 */
export interface RateLimit {
  /** Maximum requests per time window */
  maxRequests: number;
  /** Time window in seconds */
  windowSeconds: number;
  /** Recommended delay between requests in milliseconds */
  recommendedDelay: number;
}

/**
 * Interface for invitation message template
 * 
 * @interface MessageTemplate
 */
export interface MessageTemplate {
  /** Unique identifier for the template */
  id: string;
  /** Template name */
  name: string;
  /** Message content with placeholders */
  content: string;
  /** Template category */
  category: MessageCategory;
  /** Whether template is predefined */
  isPredefined: boolean;
  /** Supported placeholders */
  supportedPlaceholders: string[];
  /** Character count estimate */
  estimatedLength: number;
  /** Language/locale */
  locale: string;
}

/**
 * Enumeration for message template categories
 */
export enum MessageCategory {
  WELCOME = 'welcome',
  REMINDER = 'reminder',
  NOTIFICATION = 'notification',
  CUSTOM = 'custom',
}

/**
 * Interface for learner invitation status
 * 
 * @interface InvitationStatus
 */
export interface InvitationStatus {
  /** Learner ID */
  learnerId: string;
  /** Learner name for display */
  learnerName: string;
  /** Phone number */
  phoneNumber: string;
  /** Email address */
  email: string;
  /** Invitation status */
  status: InvitationStatusType;
  /** Timestamp of last attempt */
  lastAttempt?: Date;
  /** Error message if failed */
  errorMessage?: string;
  /** Number of retry attempts */
  retryCount: number;
  /** SMS provider used */
  providerId?: string;
  /** Message template used */
  templateId?: string;
  /** Delivery confirmation details */
  deliveryDetails?: DeliveryDetails;
}

/**
 * Enumeration for invitation status types
 */
export enum InvitationStatusType {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  SKIPPED = 'skipped',
  BOUNCED = 'bounced',
}

/**
 * Interface for SMS delivery details
 * 
 * @interface DeliveryDetails
 */
export interface DeliveryDetails {
  /** Provider's message ID */
  messageId: string;
  /** Delivery timestamp */
  deliveredAt?: Date;
  /** Delivery status from provider */
  providerStatus: string;
  /** Cost of the message */
  cost: number;
  /** Number of message segments */
  segments: number;
}

/**
 * Interface for sending statistics
 * 
 * @interface SendingStats
 */
export interface SendingStats {
  /** Total invitations to send */
  total: number;
  /** Successfully sent */
  sent: number;
  /** Failed to send */
  failed: number;
  /** Skipped (no phone number) */
  skipped: number;
  /** Currently pending */
  pending: number;
  /** Delivered confirmations */
  delivered: number;
  /** Bounced messages */
  bounced: number;
  /** Estimated total cost */
  estimatedCost: number;
  /** Actual total cost */
  actualCost: number;
  /** Start time of sending process */
  startTime?: Date;
  /** End time of sending process */
  endTime?: Date;
}

/**
 * Interface for bulk upload validation results
 * 
 * @interface ValidationResult
 */
export interface ValidationResult {
  /** Flag indicating if validation passed */
  isValid: boolean;
  /** Array of error messages */
  errors: ValidationError[];
  /** Array of warning messages */
  warnings: ValidationWarning[];
  /** Number of valid records */
  validRecords: number;
  /** Number of invalid records */
  invalidRecords: number;
  /** Validation timestamp */
  validatedAt: Date;
}

/**
 * Interface for validation errors
 * 
 * @interface ValidationError
 */
export interface ValidationError {
  /** Row number where error occurred */
  row: number;
  /** Field name with error */
  field: string;
  /** Error message */
  message: string;
  /** Error severity level */
  severity: ValidationSeverity;
  /** Suggested fix */
  suggestion?: string;
}

/**
 * Interface for validation warnings
 * 
 * @interface ValidationWarning
 */
export interface ValidationWarning {
  /** Row number where warning occurred */
  row: number;
  /** Field name with warning */
  field: string;
  /** Warning message */
  message: string;
  /** Impact description */
  impact: string;
}

/**
 * Enumeration for validation severity levels
 */
export enum ValidationSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

/**
 * Interface for CSV parsing results
 * 
 * @interface CSVParseResult
 */
export interface CSVParseResult {
  /** Parsed learner data */
  data: Partial<Learner>[];
  /** Parsing errors */
  errors: string[];
  /** Total rows processed */
  totalRows: number;
  /** Headers found in CSV */
  headers: string[];
  /** File size in bytes */
  fileSize: number;
  /** Parse timestamp */
  parsedAt: Date;
}

/**
 * Enumeration for upload modes
 */
export enum UploadMode {
  SINGLE = 'single',
  BULK = 'bulk',
}

/**
 * Interface for onboarding progress tracking
 * 
 * @interface OnboardingProgress
 */
export interface OnboardingProgress {
  /** Current step in the onboarding process */
  currentStep: OnboardingStep;
  /** Completed steps */
  completedSteps: OnboardingStep[];
  /** Total number of steps */
  totalSteps: number;
  /** Progress percentage (0-100) */
  progressPercentage: number;
  /** Start time of onboarding */
  startTime: Date;
  /** Estimated completion time */
  estimatedCompletionTime?: Date;
  /** Data from each step */
  stepData: Record<OnboardingStep, any>;
}

/**
 * Enumeration for onboarding steps
 */
export enum OnboardingStep {
  CREATE_GRADES = 'create_grades',
  UPLOAD_LEARNERS = 'upload_learners',
  SEND_INVITES = 'send_invites',
  COMPLETE = 'complete',
}

/**
 * Interface for error handling
 * 
 * @interface AppError
 */
export interface AppError {
  /** Error code */
  code: string;
  /** Human-readable error message */
  message: string;
  /** Technical details for debugging */
  details?: string;
  /** Error severity level */
  severity: ErrorSeverity;
  /** Timestamp when error occurred */
  timestamp: Date;
  /** Context where error occurred */
  context?: string;
  /** Stack trace (development only) */
  stack?: string;
}

/**
 * Enumeration for error severity levels
 */
export enum ErrorSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

/**
 * Interface for accessibility configuration
 * 
 * @interface AccessibilityConfig
 */
export interface AccessibilityConfig {
  /** Whether screen reader is enabled */
  screenReaderEnabled: boolean;
  /** Font size preference */
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  /** High contrast mode */
  highContrast: boolean;
  /** Reduced motion preference */
  reducedMotion: boolean;
  /** Voice control enabled */
  voiceControlEnabled: boolean;
}

/**
 * Interface for theme configuration
 * 
 * @interface ThemeConfig
 */
export interface ThemeConfig {
  /** Theme mode */
  mode: 'light' | 'dark' | 'auto';
  /** Primary color */
  primaryColor: string;
  /** Secondary color */
  secondaryColor: string;
  /** Background color */
  backgroundColor: string;
  /** Text color */
  textColor: string;
  /** Error color */
  errorColor: string;
  /** Success color */
  successColor: string;
  /** Warning color */
  warningColor: string;
}

/**
 * Type for navigation parameters
 */
export type NavigationParams = {
  CreateGrades: undefined;
  UploadLearners: {
    gradeIds?: string[];
    gradesCreated?: boolean;
  };
  SendInvites: {
    learnerIds?: string[];
    gradeIds?: string[];
    learnersUploaded?: boolean;
  };
};

/**
 * Type for async operation states
 */
export type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: AppError | null;
};

/**
 * Type for form field validation
 */
export type FieldValidation = {
  isValid: boolean;
  errorMessage?: string;
  warningMessage?: string;
};

/**
 * Type for API response wrapper
 */
export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: AppError;
  metadata?: {
    timestamp: Date;
    requestId: string;
    version: string;
  };
};

/**
 * Constants for the onboarding system
 */
export const ONBOARDING_CONSTANTS = {
  /** Maximum file size for bulk upload (5MB) */
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  
  /** Supported file types for bulk upload */
  SUPPORTED_FILE_TYPES: ['.csv', '.xlsx', '.xls'],
  
  /** Maximum custom message length */
  MAX_MESSAGE_LENGTH: 1600,
  
  /** Default retry attempts for failed operations */
  DEFAULT_RETRY_ATTEMPTS: 3,
  
  /** Timeout for API requests (30 seconds) */
  API_TIMEOUT: 30000,
  
  /** Minimum password length */
  MIN_PASSWORD_LENGTH: 8,
  
  /** Maximum grade name length */
  MAX_GRADE_NAME_LENGTH: 50,
  
  /** Maximum learner name length */
  MAX_LEARNER_NAME_LENGTH: 50,
  
  /** Phone number regex pattern */
  PHONE_REGEX: /^[\+]?[1-9][\d]{0,15}$/,
  
  /** Email regex pattern */
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

/**
 * Default values for various entities
 */
export const DEFAULT_VALUES = {
  /** Default theme configuration */
  THEME: {
    mode: 'light',
    primaryColor: '#007AFF',
    secondaryColor: '#34C759',
    backgroundColor: '#FFFFFF',
    textColor: '#1C1C1E',
    errorColor: '#FF3B30',
    successColor: '#34C759',
    warningColor: '#FF9500',
  } as ThemeConfig,
  
  /** Default accessibility configuration */
  ACCESSIBILITY: {
    screenReaderEnabled: false,
    fontSize: 'medium',
    highContrast: false,
    reducedMotion: false,
    voiceControlEnabled: false,
  } as AccessibilityConfig,
  
  /** Default sending statistics */
  SENDING_STATS: {
    total: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
    pending: 0,
    delivered: 0,
    bounced: 0,
    estimatedCost: 0,
    actualCost: 0,
  } as SendingStats,
} as const;

/**
 * Type guards for runtime type checking
 */
export const TypeGuards = {
  /**
   * Checks if an object is a valid Grade
   */
  isGrade: (obj: any): obj is Grade => {
    return obj &&
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.order === 'number' &&
      typeof obj.isActive === 'boolean' &&
      obj.createdAt instanceof Date;
  },
  
  /**
   * Checks if an object is a valid Learner
   */
  isLearner: (obj: any): obj is Learner => {
    return obj &&
      typeof obj.id === 'string' &&
      typeof obj.firstName === 'string' &&
      typeof obj.lastName === 'string' &&
      typeof obj.email === 'string' &&
      typeof obj.gradeId === 'string' &&
      typeof obj.isActive === 'boolean' &&
      obj.createdAt instanceof Date;
  },
  
  /**
   * Checks if an object is a valid SMSProvider
   */
  isSMSProvider: (obj: any): obj is SMSProvider => {
    return obj &&
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.costPerSMS === 'number' &&
      typeof obj.maxMessageLength === 'number' &&
      Array.isArray(obj.supportedRegions) &&
      typeof obj.reliability === 'number' &&
      typeof obj.isAvailable === 'boolean';
  },
  
  /**
   * Checks if an object is a valid AppError
   */
  isAppError: (obj: any): obj is AppError => {
    return obj &&
      typeof obj.code === 'string' &&
      typeof obj.message === 'string' &&
      Object.values(ErrorSeverity).includes(obj.severity) &&
      obj.timestamp instanceof Date;
  },
} as const;


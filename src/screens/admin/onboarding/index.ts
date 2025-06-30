/**
 * @fileoverview Index file for Admin Onboarding System
 * 
 * This file provides a centralized export point for all components, types,
 * utilities, and constants in the admin onboarding navigation system.
 * It simplifies imports and provides a clean API for consuming the system.
 * 
 * @author Admin Onboarding Team
 * @version 1.0.0
 * @since 2024-01-01
 */

// Main Navigator Component
export { default as AdminOnboardingNavigator } from './AdminOnboardingNavigator';
export type { 
  AdminOnboardingStackParamList, 
  AdminOnboardingNavigatorProps 
} from './AdminOnboardingNavigator';

// Screen Components
export { default as CreateGradesScreen } from './CreateGradesScreen';
export { default as UploadLearnersScreen } from './UploadLearnersScreen';
export { default as SendInvitesScreen } from './SendInvitesScreen';

// Types and Interfaces
export type {
  // Base Types
  BaseEntity,
  NavigationParams,
  AsyncState,
  FieldValidation,
  ApiResponse,
  
  // Core Entity Types
  Grade,
  Learner,
  EmergencyContact,
  
  // SMS and Messaging Types
  SMSProvider,
  SMSProviderConfig,
  RateLimit,
  MessageTemplate,
  InvitationStatus,
  DeliveryDetails,
  SendingStats,
  
  // Validation Types
  ValidationResult,
  ValidationError,
  ValidationWarning,
  CSVParseResult,
  
  // Utility Types
  AppError,
  AccessibilityConfig,
  ThemeConfig,
  OnboardingProgress,
} from './types';

// Enumerations
export {
  AcademicStatus,
  SetupComplexity,
  MessageCategory,
  InvitationStatusType,
  ValidationSeverity,
  UploadMode,
  OnboardingStep,
  ErrorSeverity,
} from './types';

// Type Guards
export { TypeGuards } from './types';

// Default Values
export { DEFAULT_VALUES, ONBOARDING_CONSTANTS as TYPE_CONSTANTS } from './types';

// Utility Functions
export {
  ValidationUtils,
  FormatUtils,
  DataUtils,
  CSVUtils,
  ErrorUtils,
  MessageUtils,
  AccessibilityUtils,
  PerformanceUtils,
  OnboardingUtils,
} from './utils';

// Constants
export {
  APP_CONFIG,
  FILE_UPLOAD,
  VALIDATION,
  SMS_PROVIDERS,
  MESSAGE_TEMPLATES,
  MESSAGE_PLACEHOLDERS,
  THEMES,
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  ANIMATIONS,
  ACCESSIBILITY,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  NAVIGATION,
  STORAGE_KEYS,
  API_ENDPOINTS,
  FEATURE_FLAGS,
  ONBOARDING_CONSTANTS,
} from './constants';

/**
 * Convenience exports for common use cases
 */

// Pre-configured SMS providers
export const getAvailableSMSProviders = () => SMS_PROVIDERS.filter(provider => provider.isAvailable);

// Pre-configured message templates by category
export const getTemplatesByCategory = (category: MessageCategory) => 
  MESSAGE_TEMPLATES.filter(template => template.category === category);

// Default theme configurations
export const getDefaultTheme = (mode: 'light' | 'dark' = 'light') => 
  mode === 'dark' ? THEMES.DARK : THEMES.LIGHT;

// Validation helpers
export const validateEmailAddress = ValidationUtils.isValidEmail;
export const validatePhoneNumber = ValidationUtils.isValidPhoneNumber;

// Formatting helpers
export const formatDisplayName = FormatUtils.formatName;
export const formatDisplayPhone = FormatUtils.formatPhoneNumber;
export const formatDisplayCurrency = FormatUtils.formatCurrency;
export const formatDisplayDate = FormatUtils.formatDate;

// Data processing helpers
export const generateUniqueId = DataUtils.generateId;
export const cloneObject = DataUtils.deepClone;
export const sortGrades = DataUtils.sortGradesByOrder;

// Error handling helpers
export const createAppError = ErrorUtils.createError;
export const handleAsyncOperation = ErrorUtils.handleAsync;

// Message processing helpers
export const processMessageTemplate = MessageUtils.processTemplate;
export const extractTemplatePlaceholders = MessageUtils.extractPlaceholders;
export const estimateMessageSegments = MessageUtils.estimateSMSSegments;

// Performance helpers
export const debounceFunction = PerformanceUtils.debounce;
export const throttleFunction = PerformanceUtils.throttle;
export const chunkDataArray = PerformanceUtils.chunkArray;

/**
 * Version information
 */
export const VERSION_INFO = {
  version: APP_CONFIG.VERSION,
  buildDate: new Date().toISOString(),
  components: {
    navigator: 'AdminOnboardingNavigator',
    screens: ['CreateGradesScreen', 'UploadLearnersScreen', 'SendInvitesScreen'],
    utilities: ['ValidationUtils', 'FormatUtils', 'DataUtils', 'CSVUtils', 'ErrorUtils'],
  },
} as const;

/**
 * System requirements and compatibility
 */
export const SYSTEM_REQUIREMENTS = {
  reactNative: '>=0.70.0',
  reactNavigation: '>=6.0.0',
  typescript: '>=4.8.0',
  minimumIOSVersion: '12.0',
  minimumAndroidVersion: '21',
  requiredPermissions: {
    ios: ['NSContactsUsageDescription'],
    android: ['READ_CONTACTS', 'READ_EXTERNAL_STORAGE'],
  },
} as const;

/**
 * Usage examples and documentation links
 */
export const DOCUMENTATION = {
  quickStart: 'https://docs.yourschool.com/onboarding/quick-start',
  apiReference: 'https://docs.yourschool.com/onboarding/api',
  examples: 'https://docs.yourschool.com/onboarding/examples',
  troubleshooting: 'https://docs.yourschool.com/onboarding/troubleshooting',
  changelog: 'https://docs.yourschool.com/onboarding/changelog',
} as const;


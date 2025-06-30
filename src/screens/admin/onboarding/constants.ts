/**
 * @fileoverview Constants for Admin Onboarding System
 * 
 * This file contains all constant values, configuration options, and static
 * data used throughout the admin onboarding navigation system. It provides
 * a centralized location for managing configuration and ensures consistency
 * across all components.
 * 
 * All constants follow NASA software development standards for reliability
 * and maintainability.
 * 
 * @author Admin Onboarding Team
 * @version 1.0.0
 * @since 2024-01-01
 */

import {
  SMSProvider,
  MessageTemplate,
  ThemeConfig,
  AccessibilityConfig,
  SetupComplexity,
  MessageCategory,
} from './types';

/**
 * Application Configuration Constants
 */
export const APP_CONFIG = {
  /** Application name */
  APP_NAME: 'Admin Onboarding System',
  
  /** Application version */
  VERSION: '1.0.0',
  
  /** API timeout in milliseconds */
  API_TIMEOUT: 30000,
  
  /** Maximum retry attempts for failed operations */
  MAX_RETRY_ATTEMPTS: 3,
  
  /** Retry delay in milliseconds */
  RETRY_DELAY: 1000,
  
  /** Default page size for pagination */
  DEFAULT_PAGE_SIZE: 20,
  
  /** Maximum items per page */
  MAX_PAGE_SIZE: 100,
} as const;

/**
 * File Upload Constants
 */
export const FILE_UPLOAD = {
  /** Maximum file size in bytes (5MB) */
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  
  /** Supported file types for bulk upload */
  SUPPORTED_TYPES: ['.csv', '.xlsx', '.xls'] as const,
  
  /** MIME types for file validation */
  SUPPORTED_MIME_TYPES: [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ] as const,
  
  /** Maximum number of rows in bulk upload */
  MAX_ROWS: 1000,
  
  /** Required CSV headers */
  REQUIRED_HEADERS: ['firstname', 'lastname', 'email'] as const,
  
  /** Optional CSV headers */
  OPTIONAL_HEADERS: ['phone', 'grade', 'studentid', 'notes'] as const,
} as const;

/**
 * Validation Constants
 */
export const VALIDATION = {
  /** Email regex pattern */
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  
  /** Phone number regex pattern (international format) */
  PHONE_REGEX: /^[\+]?[1-9][\d]{0,15}$/,
  
  /** Password minimum length */
  MIN_PASSWORD_LENGTH: 8,
  
  /** Maximum name length */
  MAX_NAME_LENGTH: 50,
  
  /** Maximum grade name length */
  MAX_GRADE_NAME_LENGTH: 50,
  
  /** Maximum description length */
  MAX_DESCRIPTION_LENGTH: 200,
  
  /** Maximum notes length */
  MAX_NOTES_LENGTH: 500,
  
  /** Maximum custom message length */
  MAX_MESSAGE_LENGTH: 1600,
  
  /** Invalid characters for names */
  INVALID_NAME_CHARS: /[<>\"'&]/,
  
  /** Special characters that may cause SMS issues */
  SMS_PROBLEMATIC_CHARS: /[^\x00-\x7F]/g,
} as const;

/**
 * SMS Provider Configurations
 */
export const SMS_PROVIDERS: readonly SMSProvider[] = [
  {
    id: 'twilio',
    name: 'Twilio',
    description: 'Industry-leading SMS platform with global reach and excellent reliability',
    costPerSMS: 0.0075,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 5,
    setupComplexity: SetupComplexity.EASY,
    isAvailable: true,
    iconName: 'twilio',
    apiConfig: {
      requiredKeys: ['accountSid', 'authToken', 'fromNumber'],
      optionalKeys: ['webhookUrl'],
      baseUrl: 'https://api.twilio.com/2010-04-01',
      authMethod: 'basic_auth',
      rateLimit: {
        maxRequests: 100,
        windowSeconds: 60,
        recommendedDelay: 100,
      },
    },
  },
  {
    id: 'aws-sns',
    name: 'AWS SNS',
    description: 'Amazon Simple Notification Service with competitive pricing and AWS integration',
    costPerSMS: 0.00645,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 5,
    setupComplexity: SetupComplexity.MEDIUM,
    isAvailable: true,
    iconName: 'aws',
    apiConfig: {
      requiredKeys: ['accessKeyId', 'secretAccessKey', 'region'],
      optionalKeys: ['sessionToken'],
      baseUrl: 'https://sns.{region}.amazonaws.com',
      authMethod: 'api_key',
      rateLimit: {
        maxRequests: 300,
        windowSeconds: 60,
        recommendedDelay: 50,
      },
    },
  },
  {
    id: 'messagebird',
    name: 'MessageBird',
    description: 'European SMS provider with competitive rates and strong European coverage',
    costPerSMS: 0.0050,
    maxMessageLength: 1600,
    supportedRegions: ['Europe', 'Asia', 'Americas'],
    reliability: 4,
    setupComplexity: SetupComplexity.EASY,
    isAvailable: true,
    iconName: 'messagebird',
    apiConfig: {
      requiredKeys: ['apiKey'],
      optionalKeys: ['originator'],
      baseUrl: 'https://rest.messagebird.com',
      authMethod: 'api_key',
      rateLimit: {
        maxRequests: 50,
        windowSeconds: 60,
        recommendedDelay: 200,
      },
    },
  },
  {
    id: 'vonage',
    name: 'Vonage (Nexmo)',
    description: 'Global communications platform with comprehensive API and good documentation',
    costPerSMS: 0.0070,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 4,
    setupComplexity: SetupComplexity.EASY,
    isAvailable: true,
    iconName: 'vonage',
    apiConfig: {
      requiredKeys: ['apiKey', 'apiSecret'],
      optionalKeys: ['from'],
      baseUrl: 'https://rest.nexmo.com',
      authMethod: 'api_key',
      rateLimit: {
        maxRequests: 30,
        windowSeconds: 60,
        recommendedDelay: 300,
      },
    },
  },
  {
    id: 'plivo',
    name: 'Plivo',
    description: 'Cloud communication platform with developer-friendly APIs and good pricing',
    costPerSMS: 0.0060,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 4,
    setupComplexity: SetupComplexity.EASY,
    isAvailable: true,
    iconName: 'plivo',
    apiConfig: {
      requiredKeys: ['authId', 'authToken'],
      optionalKeys: ['src'],
      baseUrl: 'https://api.plivo.com/v1',
      authMethod: 'basic_auth',
      rateLimit: {
        maxRequests: 60,
        windowSeconds: 60,
        recommendedDelay: 150,
      },
    },
  },
  {
    id: 'textmagic',
    name: 'TextMagic',
    description: 'Simple SMS service with easy setup and transparent pricing',
    costPerSMS: 0.0080,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 3,
    setupComplexity: SetupComplexity.EASY,
    isAvailable: true,
    iconName: 'textmagic',
    apiConfig: {
      requiredKeys: ['username', 'apiKey'],
      optionalKeys: [],
      baseUrl: 'https://rest.textmagic.com/api/v2',
      authMethod: 'api_key',
      rateLimit: {
        maxRequests: 40,
        windowSeconds: 60,
        recommendedDelay: 250,
      },
    },
  },
] as const;

/**
 * Message Template Configurations
 */
export const MESSAGE_TEMPLATES: readonly MessageTemplate[] = [
  {
    id: 'welcome-basic',
    name: 'Basic Welcome',
    content: 'Welcome to {SCHOOL_NAME}! Your account has been created. Login at {LOGIN_URL} with email: {EMAIL}',
    category: MessageCategory.WELCOME,
    isPredefined: true,
    supportedPlaceholders: ['SCHOOL_NAME', 'LOGIN_URL', 'EMAIL'],
    estimatedLength: 95,
    locale: 'en-US',
  },
  {
    id: 'welcome-detailed',
    name: 'Detailed Welcome',
    content: 'Hi {FIRST_NAME}! Welcome to {SCHOOL_NAME}. Your learning account is ready. Visit {LOGIN_URL} and use your email {EMAIL} to get started. Need help? Contact us at {SUPPORT_EMAIL}',
    category: MessageCategory.WELCOME,
    isPredefined: true,
    supportedPlaceholders: ['FIRST_NAME', 'SCHOOL_NAME', 'LOGIN_URL', 'EMAIL', 'SUPPORT_EMAIL'],
    estimatedLength: 165,
    locale: 'en-US',
  },
  {
    id: 'welcome-personal',
    name: 'Personal Welcome',
    content: 'Hello {FIRST_NAME} {LAST_NAME}! Your {SCHOOL_NAME} account is ready. Login: {LOGIN_URL} | Email: {EMAIL} | Grade: {GRADE_NAME}. Welcome aboard!',
    category: MessageCategory.WELCOME,
    isPredefined: true,
    supportedPlaceholders: ['FIRST_NAME', 'LAST_NAME', 'SCHOOL_NAME', 'LOGIN_URL', 'EMAIL', 'GRADE_NAME'],
    estimatedLength: 140,
    locale: 'en-US',
  },
  {
    id: 'reminder-gentle',
    name: 'Gentle Reminder',
    content: 'Reminder: Your {SCHOOL_NAME} account is waiting! Login at {LOGIN_URL} with {EMAIL}. Start learning today!',
    category: MessageCategory.REMINDER,
    isPredefined: true,
    supportedPlaceholders: ['SCHOOL_NAME', 'LOGIN_URL', 'EMAIL'],
    estimatedLength: 105,
    locale: 'en-US',
  },
  {
    id: 'reminder-urgent',
    name: 'Urgent Reminder',
    content: 'URGENT: {FIRST_NAME}, please activate your {SCHOOL_NAME} account ASAP! Login: {LOGIN_URL} | Email: {EMAIL} | Need help? Reply HELP',
    category: MessageCategory.REMINDER,
    isPredefined: true,
    supportedPlaceholders: ['FIRST_NAME', 'SCHOOL_NAME', 'LOGIN_URL', 'EMAIL'],
    estimatedLength: 125,
    locale: 'en-US',
  },
  {
    id: 'notification-assignment',
    name: 'Assignment Notification',
    content: 'Hi {FIRST_NAME}! New assignment posted in {SCHOOL_NAME}. Check your dashboard at {LOGIN_URL}. Due: {DUE_DATE}',
    category: MessageCategory.NOTIFICATION,
    isPredefined: true,
    supportedPlaceholders: ['FIRST_NAME', 'SCHOOL_NAME', 'LOGIN_URL', 'DUE_DATE'],
    estimatedLength: 110,
    locale: 'en-US',
  },
] as const;

/**
 * Placeholder Definitions and Default Values
 */
export const MESSAGE_PLACEHOLDERS = {
  SCHOOL_NAME: {
    name: 'School Name',
    description: 'Name of the educational institution',
    defaultValue: 'Your School',
    example: 'ABC Elementary School',
  },
  FIRST_NAME: {
    name: 'First Name',
    description: 'Student\'s first name',
    defaultValue: 'Student',
    example: 'John',
  },
  LAST_NAME: {
    name: 'Last Name',
    description: 'Student\'s last name',
    defaultValue: 'Learner',
    example: 'Doe',
  },
  EMAIL: {
    name: 'Email Address',
    description: 'Student\'s email address',
    defaultValue: 'student@example.com',
    example: 'john.doe@school.edu',
  },
  LOGIN_URL: {
    name: 'Login URL',
    description: 'URL for student login portal',
    defaultValue: 'https://app.yourschool.com',
    example: 'https://portal.abcschool.edu',
  },
  SUPPORT_EMAIL: {
    name: 'Support Email',
    description: 'Support contact email',
    defaultValue: 'support@yourschool.com',
    example: 'help@abcschool.edu',
  },
  GRADE_NAME: {
    name: 'Grade Name',
    description: 'Student\'s assigned grade level',
    defaultValue: 'Grade 1',
    example: 'Grade 5',
  },
  DUE_DATE: {
    name: 'Due Date',
    description: 'Assignment or task due date',
    defaultValue: 'TBD',
    example: 'Dec 15, 2024',
  },
  PHONE_NUMBER: {
    name: 'Phone Number',
    description: 'Student\'s phone number',
    defaultValue: '+1234567890',
    example: '+1 (555) 123-4567',
  },
  STUDENT_ID: {
    name: 'Student ID',
    description: 'Unique student identifier',
    defaultValue: 'STU001',
    example: 'STU2024001',
  },
} as const;

/**
 * Theme Configuration Constants
 */
export const THEMES = {
  LIGHT: {
    mode: 'light',
    primaryColor: '#007AFF',
    secondaryColor: '#34C759',
    backgroundColor: '#FFFFFF',
    textColor: '#1C1C1E',
    errorColor: '#FF3B30',
    successColor: '#34C759',
    warningColor: '#FF9500',
  } as ThemeConfig,
  
  DARK: {
    mode: 'dark',
    primaryColor: '#0A84FF',
    secondaryColor: '#30D158',
    backgroundColor: '#000000',
    textColor: '#FFFFFF',
    errorColor: '#FF453A',
    successColor: '#30D158',
    warningColor: '#FF9F0A',
  } as ThemeConfig,
} as const;

/**
 * Color Palette Constants
 */
export const COLORS = {
  // Primary Colors
  PRIMARY: '#007AFF',
  PRIMARY_DARK: '#0056CC',
  PRIMARY_LIGHT: '#4DA2FF',
  
  // Secondary Colors
  SECONDARY: '#34C759',
  SECONDARY_DARK: '#248A3D',
  SECONDARY_LIGHT: '#5DD67D',
  
  // Status Colors
  SUCCESS: '#34C759',
  ERROR: '#FF3B30',
  WARNING: '#FF9500',
  INFO: '#007AFF',
  
  // Neutral Colors
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  GRAY_100: '#F2F2F7',
  GRAY_200: '#E5E5EA',
  GRAY_300: '#D1D1D6',
  GRAY_400: '#C7C7CC',
  GRAY_500: '#AEAEB2',
  GRAY_600: '#8E8E93',
  GRAY_700: '#6C6C70',
  GRAY_800: '#48484A',
  GRAY_900: '#1C1C1E',
  
  // Background Colors
  BACKGROUND_PRIMARY: '#FFFFFF',
  BACKGROUND_SECONDARY: '#F8F9FA',
  BACKGROUND_TERTIARY: '#F2F2F7',
  
  // Text Colors
  TEXT_PRIMARY: '#1C1C1E',
  TEXT_SECONDARY: '#6C6C70',
  TEXT_TERTIARY: '#AEAEB2',
  TEXT_INVERSE: '#FFFFFF',
  
  // Border Colors
  BORDER_PRIMARY: '#E5E5EA',
  BORDER_SECONDARY: '#D1D1D6',
  BORDER_FOCUS: '#007AFF',
  
  // Status-specific Colors
  STATUS_PENDING: '#FF9500',
  STATUS_SENT: '#34C759',
  STATUS_DELIVERED: '#007AFF',
  STATUS_FAILED: '#FF3B30',
  STATUS_SKIPPED: '#8E8E93',
} as const;

/**
 * Typography Constants
 */
export const TYPOGRAPHY = {
  FONT_SIZES: {
    XS: 12,
    SM: 14,
    MD: 16,
    LG: 18,
    XL: 20,
    XXL: 24,
    XXXL: 28,
    DISPLAY: 32,
  },
  
  FONT_WEIGHTS: {
    LIGHT: '300' as const,
    REGULAR: '400' as const,
    MEDIUM: '500' as const,
    SEMIBOLD: '600' as const,
    BOLD: '700' as const,
  },
  
  LINE_HEIGHTS: {
    TIGHT: 1.2,
    NORMAL: 1.5,
    RELAXED: 1.75,
  },
} as const;

/**
 * Spacing Constants
 */
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48,
  XXXL: 64,
} as const;

/**
 * Border Radius Constants
 */
export const BORDER_RADIUS = {
  SM: 4,
  MD: 8,
  LG: 12,
  XL: 16,
  FULL: 9999,
} as const;

/**
 * Animation Constants
 */
export const ANIMATIONS = {
  DURATION: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
  },
  
  EASING: {
    EASE_IN: 'ease-in',
    EASE_OUT: 'ease-out',
    EASE_IN_OUT: 'ease-in-out',
  },
} as const;

/**
 * Accessibility Constants
 */
export const ACCESSIBILITY = {
  /** Minimum touch target size (44x44 points on iOS) */
  MIN_TOUCH_TARGET: 44,
  
  /** Recommended touch target size */
  RECOMMENDED_TOUCH_TARGET: 48,
  
  /** Minimum color contrast ratio for normal text */
  MIN_CONTRAST_RATIO: 4.5,
  
  /** Minimum color contrast ratio for large text */
  MIN_CONTRAST_RATIO_LARGE: 3.0,
  
  /** Default accessibility configuration */
  DEFAULT_CONFIG: {
    screenReaderEnabled: false,
    fontSize: 'medium' as const,
    highContrast: false,
    reducedMotion: false,
    voiceControlEnabled: false,
  } as AccessibilityConfig,
} as const;

/**
 * Error Messages Constants
 */
export const ERROR_MESSAGES = {
  // Network Errors
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  
  // Validation Errors
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PHONE: 'Please enter a valid phone number',
  INVALID_FILE_TYPE: 'File type not supported',
  FILE_TOO_LARGE: 'File size exceeds maximum limit',
  
  // SMS Errors
  SMS_SEND_FAILED: 'Failed to send SMS. Please try again.',
  SMS_PROVIDER_ERROR: 'SMS provider error. Please check your configuration.',
  SMS_RATE_LIMIT: 'SMS rate limit exceeded. Please wait before sending more messages.',
  
  // File Processing Errors
  CSV_PARSE_ERROR: 'Failed to parse CSV file. Please check the file format.',
  CSV_MISSING_HEADERS: 'CSV file is missing required headers',
  CSV_INVALID_DATA: 'CSV file contains invalid data',
  
  // Generic Errors
  UNKNOWN_ERROR: 'An unknown error occurred. Please try again.',
  OPERATION_FAILED: 'Operation failed. Please try again.',
  PERMISSION_DENIED: 'Permission denied. Please check your access rights.',
} as const;

/**
 * Success Messages Constants
 */
export const SUCCESS_MESSAGES = {
  GRADE_CREATED: 'Grade created successfully',
  LEARNER_ADDED: 'Learner added successfully',
  BULK_UPLOAD_COMPLETE: 'Bulk upload completed successfully',
  SMS_SENT: 'SMS invitation sent successfully',
  ONBOARDING_COMPLETE: 'Onboarding completed successfully',
  DATA_SAVED: 'Data saved successfully',
  SETTINGS_UPDATED: 'Settings updated successfully',
} as const;

/**
 * Navigation Constants
 */
export const NAVIGATION = {
  SCREEN_NAMES: {
    CREATE_GRADES: 'CreateGrades' as const,
    UPLOAD_LEARNERS: 'UploadLearners' as const,
    SEND_INVITES: 'SendInvites' as const,
  },
  
  ANIMATION_DURATION: 300,
  
  HEADER_HEIGHT: {
    DEFAULT: 56,
    LARGE: 96,
  },
} as const;

/**
 * Storage Keys Constants
 */
export const STORAGE_KEYS = {
  USER_PREFERENCES: 'user_preferences',
  THEME_CONFIG: 'theme_config',
  ACCESSIBILITY_CONFIG: 'accessibility_config',
  ONBOARDING_PROGRESS: 'onboarding_progress',
  SMS_PROVIDER_CONFIG: 'sms_provider_config',
  DRAFT_DATA: 'draft_data',
} as const;

/**
 * API Endpoints Constants
 */
export const API_ENDPOINTS = {
  BASE_URL: 'https://api.yourschool.com/v1',
  
  GRADES: '/grades',
  LEARNERS: '/learners',
  INVITATIONS: '/invitations',
  SMS_PROVIDERS: '/sms-providers',
  TEMPLATES: '/message-templates',
  UPLOAD: '/upload',
  
  // Authentication
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  
  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_SETTINGS: '/admin/settings',
} as const;

/**
 * Feature Flags Constants
 */
export const FEATURE_FLAGS = {
  ENABLE_BULK_UPLOAD: true,
  ENABLE_SMS_INVITATIONS: true,
  ENABLE_CUSTOM_TEMPLATES: true,
  ENABLE_ANALYTICS: true,
  ENABLE_DARK_MODE: true,
  ENABLE_ACCESSIBILITY_FEATURES: true,
  ENABLE_OFFLINE_MODE: false,
  ENABLE_PUSH_NOTIFICATIONS: true,
} as const;

/**
 * Export all constants as a single object for convenience
 */
export const ONBOARDING_CONSTANTS = {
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
} as const;


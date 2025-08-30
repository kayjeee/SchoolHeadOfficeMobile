/**
 * @file Centralized type definitions for School Head Office Mobile App
 * @description Contains all TypeScript interfaces, types, and enums for the application
 * @author Kagiso
 * @version 1.1.0
 * @updated 2025-08-22
 */

// Import updated School types
export * from './School';

// ==================== AUTHENTICATION TYPES ====================

/**
 * @typedef {string} UserRole
 * @description A type representing the possible roles a user can have.
 * These roles are expected to be provided by the Auth0 token.
 */
export type UserRole = 'admin' | 'parent' | 'student' | 'guest';

/**
 * User account status types
 */
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'deleted';

/**
 * Auth0 user profile information
 */
export interface Auth0UserProfile {
  sub: string;
  name: string;
  email?: string;
  picture?: string;
  email_verified?: boolean;
}

/**
 * Custom claims added to Auth0 token
 */
export interface Auth0CustomClaims {
  'https://schoolheadoffice.com/roles': UserRole[];
  'https://schoolheadoffice.com/school_ids'?: string[];
}

// ==================== USER PROFILE TYPES ====================

/**
 * Tracks the completion status of various onboarding steps for new users
 */
export interface OnboardingStatus {
  /** Whether the user has completed creating grade/class structures */
  createGrades: boolean;
  
  /** Whether the user has uploaded learner/student data */
  uploadLearners: boolean;
  
  /** Whether the user has sent invitation emails to stakeholders */
  sendInvites: boolean;
  
  /** Whether the admin user has completed their specific onboarding steps */
  adminOnboardingCompleted: boolean;

  /** Whether the parent user has completed their specific onboarding steps */
  parentOnboardingCompleted: boolean;

  /** Whether the guest user has completed their specific onboarding steps */
  guestOnboardingCompleted: boolean;
  
  /** Whether the entire onboarding process has been completed */
  completed: boolean;

  /** Timestamp of the last update to the onboarding status */
  lastUpdated: string | Date | null;
}

/**
 * Complete user profile object combining Auth0 and application data
 */
export interface UserProfile {
  /** The unique subject identifier from Auth0 (user.sub) */
  auth0_id: string;
  
  /** The user's full name */
  name: string;
  
  /** The user's email. Can be null for social login providers */
  email: string | null;
  
  /** URL to the user's profile picture */
  picture?: string;
  
  /** An array of roles assigned to the user */
  roles: UserRole[];
  
  /** Array of string IDs for schools associated with the user */
  school_ids?: string[];
  
  /** Optional array of fully populated School objects */
  schools?: School[];

  /** User's account status */
  status: UserStatus;
  
  /** Timestamp of last login */
  last_login: Date | string | null;

  /** Tracks the user's progress through the initial onboarding workflow */
  onboardingStatus: OnboardingStatus;
  
  /** Additional metadata */
  metadata?: {
    createdAt: Date | string;
    updatedAt: Date | string;
    lastIP?: string;
    loginCount?: number;
  };
}

// ==================== NAVIGATION TYPES ====================

/**
 * Root Navigation Types
 */
export type RootStackParamList = {
  AuthNavigator: undefined;
  MainNavigator: undefined;
  Splash: undefined;
};

/**
 * Authentication Stack
 */
export type AuthStackParamList = {
  Login: undefined;
  CompleteProfile: { userId: string };
};

/**
 * Main App Navigation
 */
export type MainStackParamList = {
  AdminOnboardingNavigator: undefined;
  AdminNavigator: undefined;
  ParentNavigator: undefined;
  GuestNavigator: undefined;
};

/**
 * Admin Onboarding Flow
 */
export type AdminOnboardingStackParamList = {
  SchoolProfile: undefined;
  CreateAdminMembers: undefined;
  InviteStaff: { optional: boolean };
  DashboardTour: undefined;
};

/**
 * Admin Tab Navigator
 */
export type AdminTabParamList = {
  AdminDashboard: undefined;
  UserManagement: undefined;
  Reports: { reportType?: string };
  Profile: undefined;
};

/**
 * Parent Tab Navigator
 */
export type ParentTabParamList = {
  ParentDashboard: undefined;
  ChildProfile: { childId: string };
  Communication: undefined;
};

/**
 * Guest Tab Navigator
 */
export type GuestTabParamList = {
  GuestHome: undefined;
  Contact: undefined;
  PublicEvents: undefined;
};

// ==================== COMPONENT PROP TYPES ====================

/**
 * Props for AuthButton component
 */
export interface AuthButtonProps {
  onPress: () => void;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
}

/**
 * Props for SchoolSwitcher component
 */
export interface SchoolSwitcherProps {
  schools: School[];
  selectedSchoolId?: string;
  onSchoolSelect: (schoolId: string) => void;
  disabled?: boolean;
}

/**
 * Props for RoleSwitchButton component
 */
export interface RoleSwitchButtonProps {
  currentRole: UserRole;
  availableRoles: UserRole[];
  onRoleChange: (role: UserRole) => void;
  disabled?: boolean;
}

/**
 * Props for ProgressBar component
 */
export interface ProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
}

/**
 * Props for ToggleSelector components
 */
export interface ToggleSelectorProps<T> {
  options: { label: string; value: T }[];
  selectedValue: T;
  onValueChange: (value: T) => void;
  disabled?: boolean;
}

// ==================== API & SERVICE TYPES ====================

/**
 * Standard API response format
 */
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
  statusCode: number;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Login request payload
 */
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Complete profile request payload
 */
export interface CompleteProfileRequest {
  userId: string;
  email: string;
  name: string;
  schoolName?: string;
}

// ==================== MOCK DATA TYPES ====================

/**
 * Factory options for generating mock data
 */
export interface MockFactoryOptions {
  count?: number;
  overrides?: Partial<any>;
}

// ==================== THEME TYPES ====================

/**
 * Color palette type
 */
export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  background: string;
  surface: string;
  text: {
    primary: string;
    secondary: string;
    disabled: string;
  };
  border: string;
}

/**
 * Typography scale
 */
export interface TypographyScale {
  h1: TextStyle;
  h2: TextStyle;
  h3: TextStyle;
  h4: TextStyle;
  h5: TextStyle;
  h6: TextStyle;
  subtitle1: TextStyle;
  subtitle2: TextStyle;
  body1: TextStyle;
  body2: TextStyle;
  button: TextStyle;
  caption: TextStyle;
  overline: TextStyle;
}

// ==================== UTILITY TYPES ====================

/**
 * Partial but require some properties utility type
 */
export type AtLeast<T, K extends keyof T> = Partial<T> & Pick<T, K>;

/**
 * Make specific properties optional
 */
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Make specific properties required
 */
export type RequiredFields<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;
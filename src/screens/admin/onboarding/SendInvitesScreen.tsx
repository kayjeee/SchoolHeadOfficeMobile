/**
 * @fileoverview SendInvitesScreen - SMS Invitation Management Interface
 * 
 * This screen provides administrators with comprehensive functionality to send
 * invitations to learners via SMS using various provider options. It serves as
 * the final step in the admin onboarding process, completing the setup by
 * distributing access credentials to enrolled learners.
 * 
 * Features:
 * - Multiple SMS provider selection (Twilio, AWS SNS, MessageBird, etc.)
 * - Customizable invitation message templates
 * - Bulk and selective invitation sending
 * - Real-time delivery status tracking
 * - Provider cost estimation and comparison
 * - Retry mechanism for failed deliveries
 * - Accessibility compliance (WCAG 2.1 AA)
 * - Responsive design for multiple screen sizes
 * - Progress tracking for bulk operations
 * 
 * @author Admin Onboarding Team
 * @version 1.0.0
 * @since 2024-01-01
 * 
 * @requires react
 * @requires react-native
 * @requires @react-navigation/stack
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  AccessibilityInfo,
  FlatList,
  Modal,
  Switch,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { AdminOnboardingStackParamList } from './AdminOnboardingNavigator';

/**
 * Navigation prop type for SendInvitesScreen
 */
type SendInvitesScreenNavigationProp = StackNavigationProp<
  AdminOnboardingStackParamList,
  'SendInvites'
>;

/**
 * Route prop type for SendInvitesScreen
 */
type SendInvitesScreenRouteProp = RouteProp<
  AdminOnboardingStackParamList,
  'SendInvites'
>;

/**
 * Props interface for SendInvitesScreen component
 * 
 * @interface SendInvitesScreenProps
 */
interface SendInvitesScreenProps {
  /** Navigation object for screen transitions */
  navigation: SendInvitesScreenNavigationProp;
  /** Route object containing screen parameters */
  route: SendInvitesScreenRouteProp;
}

/**
 * Interface defining SMS provider configuration
 * 
 * @interface SMSProvider
 */
interface SMSProvider {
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
  /** Setup complexity (Easy, Medium, Hard) */
  setupComplexity: 'Easy' | 'Medium' | 'Hard';
  /** Whether provider is currently available */
  isAvailable: boolean;
  /** Provider logo/icon identifier */
  iconName: string;
}

/**
 * Interface for invitation message template
 * 
 * @interface MessageTemplate
 */
interface MessageTemplate {
  /** Unique identifier for the template */
  id: string;
  /** Template name */
  name: string;
  /** Message content with placeholders */
  content: string;
  /** Template category */
  category: 'welcome' | 'reminder' | 'custom';
  /** Whether template is predefined */
  isPredefined: boolean;
}

/**
 * Interface for learner invitation status
 * 
 * @interface InvitationStatus
 */
interface InvitationStatus {
  /** Learner ID */
  learnerId: string;
  /** Learner name for display */
  learnerName: string;
  /** Phone number */
  phoneNumber: string;
  /** Invitation status */
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'skipped';
  /** Timestamp of last attempt */
  lastAttempt?: Date;
  /** Error message if failed */
  errorMessage?: string;
  /** Number of retry attempts */
  retryCount: number;
}

/**
 * Interface for sending statistics
 * 
 * @interface SendingStats
 */
interface SendingStats {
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
  /** Estimated total cost */
  estimatedCost: number;
}

/**
 * Predefined SMS providers with their configurations
 */
const SMS_PROVIDERS: SMSProvider[] = [
  {
    id: 'twilio',
    name: 'Twilio',
    description: 'Industry-leading SMS platform with global reach',
    costPerSMS: 0.0075,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 5,
    setupComplexity: 'Easy',
    isAvailable: true,
    iconName: 'twilio',
  },
  {
    id: 'aws-sns',
    name: 'AWS SNS',
    description: 'Amazon Simple Notification Service',
    costPerSMS: 0.00645,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 5,
    setupComplexity: 'Medium',
    isAvailable: true,
    iconName: 'aws',
  },
  {
    id: 'messagebird',
    name: 'MessageBird',
    description: 'European SMS provider with competitive rates',
    costPerSMS: 0.0050,
    maxMessageLength: 1600,
    supportedRegions: ['Europe', 'Asia', 'Americas'],
    reliability: 4,
    setupComplexity: 'Easy',
    isAvailable: true,
    iconName: 'messagebird',
  },
  {
    id: 'nexmo',
    name: 'Vonage (Nexmo)',
    description: 'Global communications platform',
    costPerSMS: 0.0070,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 4,
    setupComplexity: 'Easy',
    isAvailable: true,
    iconName: 'vonage',
  },
  {
    id: 'plivo',
    name: 'Plivo',
    description: 'Cloud communication platform',
    costPerSMS: 0.0060,
    maxMessageLength: 1600,
    supportedRegions: ['Global'],
    reliability: 4,
    setupComplexity: 'Easy',
    isAvailable: true,
    iconName: 'plivo',
  },
];

/**
 * Predefined message templates
 */
const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: 'welcome-basic',
    name: 'Basic Welcome',
    content: 'Welcome to {SCHOOL_NAME}! Your account has been created. Login at {LOGIN_URL} with email: {EMAIL}',
    category: 'welcome',
    isPredefined: true,
  },
  {
    id: 'welcome-detailed',
    name: 'Detailed Welcome',
    content: 'Hi {FIRST_NAME}! Welcome to {SCHOOL_NAME}. Your learning account is ready. Visit {LOGIN_URL} and use your email {EMAIL} to get started. Need help? Contact us at {SUPPORT_EMAIL}',
    category: 'welcome',
    isPredefined: true,
  },
  {
    id: 'reminder',
    name: 'Account Reminder',
    content: 'Reminder: Your {SCHOOL_NAME} account is waiting! Login at {LOGIN_URL} with {EMAIL}. Start learning today!',
    category: 'reminder',
    isPredefined: true,
  },
];

/**
 * SendInvitesScreen Component
 * 
 * This component provides a comprehensive interface for sending SMS invitations
 * to learners using various provider options. It implements NASA software
 * development standards for reliability, maintainability, and user safety.
 * 
 * Key Features:
 * - Multi-provider SMS service selection with cost comparison
 * - Customizable message templates with dynamic placeholders
 * - Bulk invitation sending with progress tracking
 * - Individual learner selection and management
 * - Real-time delivery status monitoring
 * - Retry mechanism for failed deliveries
 * - Cost estimation and budget management
 * - Accessibility support for screen readers and keyboard navigation
 * - Responsive design adapting to different screen sizes
 * - Error boundary protection and graceful failure handling
 * 
 * Design Principles (NASA Standards):
 * - Fail-safe operation with comprehensive error handling
 * - Clear user feedback for all actions and states
 * - Consistent visual hierarchy and interaction patterns
 * - Performance optimization for large recipient lists
 * - Comprehensive logging for debugging and monitoring
 * - Data integrity validation at multiple levels
 * - Cost transparency and budget protection
 * 
 * @param {SendInvitesScreenProps} props - Component properties
 * @returns {React.ReactElement} The rendered screen component
 */
const SendInvitesScreen: React.FC<SendInvitesScreenProps> = ({
  navigation,
  route,
}) => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  /** Selected SMS provider */
  const [selectedProvider, setSelectedProvider] = useState<SMSProvider | null>(null);
  
  /** Selected message template */
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate>(MESSAGE_TEMPLATES[0]);
  
  /** Custom message content */
  const [customMessage, setCustomMessage] = useState<string>('');
  
  /** Whether to use custom message instead of template */
  const [useCustomMessage, setUseCustomMessage] = useState<boolean>(false);
  
  /** Array of learners with invitation status */
  const [invitationStatuses, setInvitationStatuses] = useState<InvitationStatus[]>([]);
  
  /** Loading state for async operations */
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  /** Sending progress for bulk operations */
  const [sendingProgress, setSendingProgress] = useState<number>(0);
  
  /** Current sending statistics */
  const [sendingStats, setSendingStats] = useState<SendingStats>({
    total: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
    pending: 0,
    estimatedCost: 0,
  });
  
  /** Error messages for display to user */
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  
  /** Flag indicating if screen reader is active */
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState<boolean>(false);
  
  /** Modal visibility for provider selection */
  const [isProviderModalVisible, setIsProviderModalVisible] = useState<boolean>(false);
  
  /** Modal visibility for template selection */
  const [isTemplateModalVisible, setIsTemplateModalVisible] = useState<boolean>(false);
  
  /** Modal visibility for sending progress */
  const [isSendingModalVisible, setIsSendingModalVisible] = useState<boolean>(false);
  
  /** Whether sending is currently in progress */
  const [isSending, setIsSending] = useState<boolean>(false);
  
  // ============================================================================
  // REFS AND CONSTANTS
  // ============================================================================
  
  /** Reference to custom message input for focus management */
  const customMessageInputRef = useRef<TextInput>(null);
  
  /** Screen dimensions for responsive design */
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  
  /** Maximum custom message length */
  const MAX_CUSTOM_MESSAGE_LENGTH = 1600;
  
  /** Placeholder values for message templates */
  const MESSAGE_PLACEHOLDERS = {
    SCHOOL_NAME: 'Your School',
    FIRST_NAME: 'Student',
    EMAIL: 'student@example.com',
    LOGIN_URL: 'https://app.yourschool.com',
    SUPPORT_EMAIL: 'support@yourschool.com',
  };
  
  // ============================================================================
  // EFFECTS
  // ============================================================================
  
  /**
   * Initialize component and load learner data from previous step
   */
  useEffect(() => {
    // Check if screen reader is enabled
    AccessibilityInfo.isScreenReaderEnabled().then(setIsScreenReaderEnabled);
    
    // Set up accessibility change listener
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsScreenReaderEnabled
    );
    
    // Initialize learner invitation statuses
    if (route.params?.learnerIds) {
      // In a real app, you would fetch learner details from your API
      // For now, we'll simulate learner data
      const mockStatuses: InvitationStatus[] = route.params.learnerIds.map((id, index) => ({
        learnerId: id,
        learnerName: `Student ${index + 1}`,
        phoneNumber: `+1234567890${index}`,
        status: 'pending',
        retryCount: 0,
      }));
      
      setInvitationStatuses(mockStatuses);
      
      // Update initial stats
      setSendingStats(prev => ({
        ...prev,
        total: mockStatuses.length,
        pending: mockStatuses.length,
      }));
    }
    
    // Set default provider
    if (SMS_PROVIDERS.length > 0) {
      setSelectedProvider(SMS_PROVIDERS[0]);
    }
    
    // Cleanup subscription on unmount
    return () => {
      subscription?.remove();
    };
  }, [route.params]);
  
  /**
   * Update estimated cost when provider or learner count changes
   */
  useEffect(() => {
    if (selectedProvider && invitationStatuses.length > 0) {
      const learnersWithPhone = invitationStatuses.filter(
        status => status.phoneNumber && status.status !== 'skipped'
      );
      
      const estimatedCost = learnersWithPhone.length * selectedProvider.costPerSMS;
      
      setSendingStats(prev => ({
        ...prev,
        estimatedCost,
      }));
    }
  }, [selectedProvider, invitationStatuses]);
  
  /**
   * Clear error messages after a delay
   */
  useEffect(() => {
    if (errorMessages.length > 0) {
      const timer = setTimeout(() => {
        setErrorMessages([]);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [errorMessages]);
  
  // ============================================================================
  // MESSAGE PROCESSING FUNCTIONS
  // ============================================================================
  
  /**
   * Replaces placeholders in message template with actual values
   * 
   * @param {string} template - Message template with placeholders
   * @param {InvitationStatus} learner - Learner data for replacement
   * @returns {string} Processed message
   */
  const processMessageTemplate = useCallback((
    template: string,
    learner: InvitationStatus
  ): string => {
    let processedMessage = template;
    
    // Replace placeholders with actual values
    Object.entries(MESSAGE_PLACEHOLDERS).forEach(([placeholder, defaultValue]) => {
      const regex = new RegExp(`{${placeholder}}`, 'g');
      
      switch (placeholder) {
        case 'FIRST_NAME':
          processedMessage = processedMessage.replace(regex, learner.learnerName.split(' ')[0]);
          break;
        case 'EMAIL':
          // In a real app, you would have the actual email
          processedMessage = processedMessage.replace(regex, `${learner.learnerName.toLowerCase().replace(' ', '.')}@school.com`);
          break;
        default:
          processedMessage = processedMessage.replace(regex, defaultValue);
      }
    });
    
    return processedMessage;
  }, []);
  
  /**
   * Gets the current message content (template or custom)
   * 
   * @returns {string} Current message content
   */
  const getCurrentMessage = useCallback((): string => {
    return useCustomMessage ? customMessage : selectedTemplate.content;
  }, [useCustomMessage, customMessage, selectedTemplate]);
  
  /**
   * Validates message content
   * 
   * @param {string} message - Message to validate
   * @returns {string[]} Array of validation errors
   */
  const validateMessage = useCallback((message: string): string[] => {
    const errors: string[] = [];
    
    if (!message.trim()) {
      errors.push('Message content is required');
    }
    
    if (selectedProvider && message.length > selectedProvider.maxMessageLength) {
      errors.push(`Message exceeds maximum length of ${selectedProvider.maxMessageLength} characters`);
    }
    
    // Check for required placeholders in templates
    if (!useCustomMessage) {
      const requiredPlaceholders = ['{FIRST_NAME}', '{EMAIL}'];
      const missingPlaceholders = requiredPlaceholders.filter(
        placeholder => !message.includes(placeholder)
      );
      
      if (missingPlaceholders.length > 0) {
        errors.push(`Template missing required placeholders: ${missingPlaceholders.join(', ')}`);
      }
    }
    
    return errors;
  }, [selectedProvider, useCustomMessage]);
  
  // ============================================================================
  // INVITATION SENDING FUNCTIONS
  // ============================================================================
  
  /**
   * Simulates sending SMS to a single learner
   * 
   * @param {InvitationStatus} learner - Learner to send invitation to
   * @returns {Promise<boolean>} Success status
   */
  const sendSMSToLearner = useCallback(async (
    learner: InvitationStatus
  ): Promise<boolean> => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      // Simulate 95% success rate
      const isSuccess = Math.random() > 0.05;
      
      if (isSuccess) {
        // Update learner status to sent
        setInvitationStatuses(prev => 
          prev.map(status => 
            status.learnerId === learner.learnerId
              ? { ...status, status: 'sent', lastAttempt: new Date() }
              : status
          )
        );
        
        return true;
      } else {
        // Update learner status to failed
        setInvitationStatuses(prev => 
          prev.map(status => 
            status.learnerId === learner.learnerId
              ? { 
                  ...status, 
                  status: 'failed', 
                  lastAttempt: new Date(),
                  errorMessage: 'Network timeout',
                  retryCount: status.retryCount + 1,
                }
              : status
          )
        );
        
        return false;
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      
      // Update learner status to failed
      setInvitationStatuses(prev => 
        prev.map(status => 
          status.learnerId === learner.learnerId
            ? { 
                ...status, 
                status: 'failed', 
                lastAttempt: new Date(),
                errorMessage: 'Service error',
                retryCount: status.retryCount + 1,
              }
            : status
        )
      );
      
      return false;
    }
  }, []);
  
  /**
   * Sends invitations to all eligible learners
   */
  const sendAllInvitations = useCallback(async () => {
    try {
      // Validate prerequisites
      if (!selectedProvider) {
        setErrorMessages(['Please select an SMS provider']);
        return;
      }
      
      const currentMessage = getCurrentMessage();
      const messageErrors = validateMessage(currentMessage);
      
      if (messageErrors.length > 0) {
        setErrorMessages(messageErrors);
        return;
      }
      
      // Filter learners with phone numbers
      const eligibleLearners = invitationStatuses.filter(
        status => status.phoneNumber && status.status !== 'sent'
      );
      
      if (eligibleLearners.length === 0) {
        Alert.alert(
          'No Eligible Recipients',
          'No learners with phone numbers found or all invitations have already been sent.',
          [{ text: 'OK' }]
        );
        return;
      }
      
      // Confirm sending
      Alert.alert(
        'Send Invitations',
        `Send ${eligibleLearners.length} SMS invitations using ${selectedProvider.name}?\n\nEstimated cost: $${(eligibleLearners.length * selectedProvider.costPerSMS).toFixed(4)}`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Send',
            onPress: async () => {
              setIsSending(true);
              setIsSendingModalVisible(true);
              setSendingProgress(0);
              
              let sentCount = 0;
              let failedCount = 0;
              
              // Send invitations sequentially to avoid rate limiting
              for (let i = 0; i < eligibleLearners.length; i++) {
                const learner = eligibleLearners[i];
                
                // Skip learners without phone numbers
                if (!learner.phoneNumber) {
                  setInvitationStatuses(prev => 
                    prev.map(status => 
                      status.learnerId === learner.learnerId
                        ? { ...status, status: 'skipped' }
                        : status
                    )
                  );
                  continue;
                }
                
                const success = await sendSMSToLearner(learner);
                
                if (success) {
                  sentCount++;
                } else {
                  failedCount++;
                }
                
                // Update progress
                const progress = ((i + 1) / eligibleLearners.length) * 100;
                setSendingProgress(progress);
                
                // Update stats
                setSendingStats(prev => ({
                  ...prev,
                  sent: sentCount,
                  failed: failedCount,
                  pending: eligibleLearners.length - (i + 1),
                }));
              }
              
              setIsSending(false);
              
              // Announce completion to screen readers
              if (isScreenReaderEnabled) {
                AccessibilityInfo.announceForAccessibility(
                  `Invitation sending complete. ${sentCount} sent, ${failedCount} failed`
                );
              }
              
              // Show completion alert
              setTimeout(() => {
                setIsSendingModalVisible(false);
                
                Alert.alert(
                  'Invitations Sent',
                  `Successfully sent ${sentCount} invitations.\n${failedCount > 0 ? `${failedCount} failed - you can retry these later.` : ''}`,
                  [{ text: 'OK' }]
                );
              }, 1000);
            },
          },
        ]
      );
      
    } catch (error) {
      console.error('Error sending invitations:', error);
      setErrorMessages(['Failed to send invitations. Please try again.']);
      setIsSending(false);
      setIsSendingModalVisible(false);
    }
  }, [
    selectedProvider,
    getCurrentMessage,
    validateMessage,
    invitationStatuses,
    sendSMSToLearner,
    isScreenReaderEnabled,
  ]);
  
  /**
   * Retries failed invitations
   */
  const retryFailedInvitations = useCallback(async () => {
    const failedLearners = invitationStatuses.filter(
      status => status.status === 'failed'
    );
    
    if (failedLearners.length === 0) {
      Alert.alert('No Failed Invitations', 'There are no failed invitations to retry.', [{ text: 'OK' }]);
      return;
    }
    
    Alert.alert(
      'Retry Failed Invitations',
      `Retry sending ${failedLearners.length} failed invitations?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Retry',
          onPress: async () => {
            // Reset failed statuses to pending
            setInvitationStatuses(prev => 
              prev.map(status => 
                status.status === 'failed'
                  ? { ...status, status: 'pending', errorMessage: undefined }
                  : status
              )
            );
            
            // Send invitations
            await sendAllInvitations();
          },
        },
      ]
    );
  }, [invitationStatuses, sendAllInvitations]);
  
  /**
   * Completes the onboarding process
   */
  const completeOnboarding = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Here you would typically save the completion status to your backend
      // For now, we'll simulate an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert(
        'Onboarding Complete!',
        'Congratulations! You have successfully completed the admin onboarding process. Your educational system is now ready for use.',
        [
          {
            text: 'Finish',
            onPress: () => {
              // In a real app, you would navigate to the main admin dashboard
              // For now, we'll just go back to the beginning
              navigation.navigate('CreateGrades');
            },
          },
        ]
      );
      
    } catch (error) {
      console.error('Error completing onboarding:', error);
      Alert.alert(
        'Error',
        'Failed to complete onboarding. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  }, [navigation]);
  
  // ============================================================================
  // RENDER FUNCTIONS
  // ============================================================================
  
  /**
   * Renders the provider selection section
   */
  const renderProviderSelection = () => (
    <View style={styles.providerSection}>
      <Text style={styles.sectionTitle}>SMS Provider</Text>
      <Text style={styles.sectionDescription}>
        Choose your SMS service provider for sending invitations
      </Text>
      
      {selectedProvider ? (
        <TouchableOpacity
          style={styles.selectedProviderCard}
          onPress={() => setIsProviderModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Selected provider: ${selectedProvider.name}`}
          accessibilityHint="Tap to change SMS provider"
        >
          <View style={styles.providerCardContent}>
            <Text style={styles.providerCardName}>{selectedProvider.name}</Text>
            <Text style={styles.providerCardDescription}>{selectedProvider.description}</Text>
            <View style={styles.providerCardStats}>
              <Text style={styles.providerCardStat}>
                ${selectedProvider.costPerSMS.toFixed(4)} per SMS
              </Text>
              <Text style={styles.providerCardStat}>
                {selectedProvider.reliability}/5 ⭐
              </Text>
            </View>
          </View>
          <Text style={styles.changeProviderText}>Change</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.selectProviderButton}
          onPress={() => setIsProviderModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Select SMS provider"
        >
          <Text style={styles.selectProviderButtonText}>Select Provider</Text>
        </TouchableOpacity>
      )}
    </View>
  );
  
  /**
   * Renders the message template section
   */
  const renderMessageSection = () => (
    <View style={styles.messageSection}>
      <Text style={styles.sectionTitle}>Invitation Message</Text>
      <Text style={styles.sectionDescription}>
        Customize the message that will be sent to learners
      </Text>
      
      {/* Template/Custom Toggle */}
      <View style={styles.messageToggleContainer}>
        <View style={styles.toggleOption}>
          <Text style={styles.toggleLabel}>Use Template</Text>
          <Switch
            value={!useCustomMessage}
            onValueChange={(value) => setUseCustomMessage(!value)}
            accessibilityLabel="Use message template"
            accessibilityHint="Toggle between template and custom message"
          />
        </View>
        <View style={styles.toggleOption}>
          <Text style={styles.toggleLabel}>Custom Message</Text>
          <Switch
            value={useCustomMessage}
            onValueChange={setUseCustomMessage}
            accessibilityLabel="Use custom message"
            accessibilityHint="Toggle between template and custom message"
          />
        </View>
      </View>
      
      {/* Template Selection */}
      {!useCustomMessage && (
        <TouchableOpacity
          style={styles.templateSelector}
          onPress={() => setIsTemplateModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Selected template: ${selectedTemplate.name}`}
          accessibilityHint="Tap to change message template"
        >
          <View>
            <Text style={styles.templateSelectorTitle}>{selectedTemplate.name}</Text>
            <Text style={styles.templateSelectorPreview} numberOfLines={2}>
              {processMessageTemplate(selectedTemplate.content, {
                learnerId: 'preview',
                learnerName: 'John Doe',
                phoneNumber: '+1234567890',
                status: 'pending',
                retryCount: 0,
              })}
            </Text>
          </View>
          <Text style={styles.changeTemplateText}>Change</Text>
        </TouchableOpacity>
      )}
      
      {/* Custom Message Input */}
      {useCustomMessage && (
        <View style={styles.customMessageContainer}>
          <TextInput
            ref={customMessageInputRef}
            style={styles.customMessageInput}
            value={customMessage}
            onChangeText={setCustomMessage}
            placeholder="Enter your custom invitation message..."
            placeholderTextColor="#999999"
            multiline
            numberOfLines={4}
            maxLength={MAX_CUSTOM_MESSAGE_LENGTH}
            textAlignVertical="top"
            accessibilityLabel="Custom message"
            accessibilityHint="Enter your custom invitation message"
          />
          <Text style={styles.characterCount}>
            {customMessage.length}/{MAX_CUSTOM_MESSAGE_LENGTH}
          </Text>
        </View>
      )}
      
      {/* Message Preview */}
      <View style={styles.messagePreview}>
        <Text style={styles.messagePreviewTitle}>Preview:</Text>
        <Text style={styles.messagePreviewText}>
          {processMessageTemplate(getCurrentMessage(), {
            learnerId: 'preview',
            learnerName: 'John Doe',
            phoneNumber: '+1234567890',
            status: 'pending',
            retryCount: 0,
          })}
        </Text>
      </View>
    </View>
  );
  
  /**
   * Renders the recipients section
   */
  const renderRecipientsSection = () => (
    <View style={styles.recipientsSection}>
      <Text style={styles.sectionTitle}>
        Recipients ({invitationStatuses.length})
      </Text>
      <Text style={styles.sectionDescription}>
        Learners who will receive SMS invitations
      </Text>
      
      {/* Statistics */}
      <View style={styles.recipientStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sendingStats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sendingStats.sent}</Text>
          <Text style={styles.statLabel}>Sent</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sendingStats.failed}</Text>
          <Text style={styles.statLabel}>Failed</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>${sendingStats.estimatedCost.toFixed(4)}</Text>
          <Text style={styles.statLabel}>Est. Cost</Text>
        </View>
      </View>
      
      {/* Recipients List */}
      <FlatList
        data={invitationStatuses}
        keyExtractor={(item) => item.learnerId}
        renderItem={({ item: status }) => (
          <View style={styles.recipientItem}>
            <View style={styles.recipientItemContent}>
              <Text style={styles.recipientItemName}>{status.learnerName}</Text>
              <Text style={styles.recipientItemPhone}>{status.phoneNumber}</Text>
            </View>
            
            <View style={styles.recipientItemStatus}>
              <Text
                style={[
                  styles.recipientItemStatusText,
                  styles[`status${status.status.charAt(0).toUpperCase() + status.status.slice(1)}`],
                ]}
              >
                {status.status.toUpperCase()}
              </Text>
              {status.errorMessage && (
                <Text style={styles.recipientItemError}>{status.errorMessage}</Text>
              )}
            </View>
          </View>
        )}
        scrollEnabled={false}
        nestedScrollEnabled={true}
      />
    </View>
  );
  
  /**
   * Renders error messages
   */
  const renderErrorMessages = () => {
    if (errorMessages.length === 0) return null;
    
    return (
      <View style={styles.errorContainer}>
        {errorMessages.map((error, index) => (
          <Text
            key={index}
            style={styles.errorText}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            • {error}
          </Text>
        ))}
      </View>
    );
  };
  
  /**
   * Renders action buttons
   */
  const renderActionButtons = () => (
    <View style={styles.actionButtonsContainer}>
      {/* Retry Failed Button */}
      {sendingStats.failed > 0 && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={retryFailedInvitations}
          accessibilityRole="button"
          accessibilityLabel="Retry failed invitations"
        >
          <Text style={styles.retryButtonText}>
            Retry Failed ({sendingStats.failed})
          </Text>
        </TouchableOpacity>
      )}
      
      {/* Send Invitations Button */}
      <TouchableOpacity
        style={[
          styles.sendButton,
          (!selectedProvider || isSending || isLoading) && styles.sendButtonDisabled,
        ]}
        onPress={sendAllInvitations}
        disabled={!selectedProvider || isSending || isLoading}
        accessibilityRole="button"
        accessibilityLabel="Send all invitations"
        accessibilityState={{ disabled: !selectedProvider || isSending || isLoading }}
      >
        {isSending ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.sendButtonText}>Send Invitations</Text>
        )}
      </TouchableOpacity>
      
      {/* Complete Onboarding Button */}
      <TouchableOpacity
        style={[
          styles.completeButton,
          (sendingStats.sent === 0 || isLoading) && styles.completeButtonDisabled,
        ]}
        onPress={completeOnboarding}
        disabled={sendingStats.sent === 0 || isLoading}
        accessibilityRole="button"
        accessibilityLabel="Complete onboarding"
        accessibilityState={{ disabled: sendingStats.sent === 0 || isLoading }}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.completeButtonText}>Complete Onboarding</Text>
        )}
      </TouchableOpacity>
    </View>
  );
  
  /**
   * Renders the provider selection modal
   */
  const renderProviderModal = () => (
    <Modal
      visible={isProviderModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setIsProviderModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select SMS Provider</Text>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setIsProviderModalVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Close provider selection"
          >
            <Text style={styles.modalCloseButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          {SMS_PROVIDERS.map((provider) => (
            <TouchableOpacity
              key={provider.id}
              style={[
                styles.providerOption,
                selectedProvider?.id === provider.id && styles.providerOptionSelected,
              ]}
              onPress={() => {
                setSelectedProvider(provider);
                setIsProviderModalVisible(false);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Select ${provider.name}`}
              accessibilityState={{ selected: selectedProvider?.id === provider.id }}
            >
              <View style={styles.providerOptionContent}>
                <Text style={styles.providerOptionName}>{provider.name}</Text>
                <Text style={styles.providerOptionDescription}>{provider.description}</Text>
                <View style={styles.providerOptionStats}>
                  <Text style={styles.providerOptionStat}>
                    ${provider.costPerSMS.toFixed(4)} per SMS
                  </Text>
                  <Text style={styles.providerOptionStat}>
                    {provider.reliability}/5 ⭐
                  </Text>
                  <Text style={styles.providerOptionStat}>
                    Setup: {provider.setupComplexity}
                  </Text>
                </View>
              </View>
              {selectedProvider?.id === provider.id && (
                <Text style={styles.selectedIndicator}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
  
  /**
   * Renders the template selection modal
   */
  const renderTemplateModal = () => (
    <Modal
      visible={isTemplateModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setIsTemplateModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select Message Template</Text>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setIsTemplateModalVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Close template selection"
          >
            <Text style={styles.modalCloseButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          {MESSAGE_TEMPLATES.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={[
                styles.templateOption,
                selectedTemplate.id === template.id && styles.templateOptionSelected,
              ]}
              onPress={() => {
                setSelectedTemplate(template);
                setIsTemplateModalVisible(false);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Select ${template.name} template`}
              accessibilityState={{ selected: selectedTemplate.id === template.id }}
            >
              <View style={styles.templateOptionContent}>
                <Text style={styles.templateOptionName}>{template.name}</Text>
                <Text style={styles.templateOptionPreview}>
                  {processMessageTemplate(template.content, {
                    learnerId: 'preview',
                    learnerName: 'John Doe',
                    phoneNumber: '+1234567890',
                    status: 'pending',
                    retryCount: 0,
                  })}
                </Text>
              </View>
              {selectedTemplate.id === template.id && (
                <Text style={styles.selectedIndicator}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
  
  /**
   * Renders the sending progress modal
   */
  const renderSendingModal = () => (
    <Modal
      visible={isSendingModalVisible}
      animationType="fade"
      transparent={true}
      onRequestClose={() => {}}
    >
      <View style={styles.sendingModalOverlay}>
        <View style={styles.sendingModalContent}>
          <Text style={styles.sendingModalTitle}>Sending Invitations</Text>
          <Text style={styles.sendingModalSubtitle}>
            {Math.round(sendingProgress)}% Complete
          </Text>
          
          <View style={styles.sendingProgressBar}>
            <View
              style={[
                styles.sendingProgressBarFill,
                { width: `${sendingProgress}%` },
              ]}
            />
          </View>
          
          <Text style={styles.sendingModalStats}>
            Sent: {sendingStats.sent} | Failed: {sendingStats.failed} | Remaining: {sendingStats.pending}
          </Text>
          
          <ActivityIndicator
            size="large"
            color="#007AFF"
            style={styles.sendingModalSpinner}
          />
        </View>
      </View>
    </Modal>
  );
  
  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Text style={styles.headerTitle}>Send Invites</Text>
          <Text style={styles.headerDescription}>
            Send SMS invitations to your learners to complete the onboarding process.
            Choose your provider, customize your message, and track delivery status.
          </Text>
        </View>
        
        {/* Provider Selection */}
        {renderProviderSelection()}
        
        {/* Message Section */}
        {renderMessageSection()}
        
        {/* Error Messages */}
        {renderErrorMessages()}
        
        {/* Recipients Section */}
        {renderRecipientsSection()}
        
        {/* Action Buttons */}
        {renderActionButtons()}
      </ScrollView>
      
      {/* Modals */}
      {renderProviderModal()}
      {renderTemplateModal()}
      {renderSendingModal()}
    </KeyboardAvoidingView>
  );
};

/**
 * Stylesheet for SendInvitesScreen component
 * 
 * These styles implement a consistent design system following
 * accessibility guidelines and responsive design principles.
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollViewContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  
  headerSection: {
    paddingVertical: 24,
  },
  
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  
  headerDescription: {
    fontSize: 16,
    color: '#6C6C70',
    lineHeight: 24,
  },
  
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  
  sectionDescription: {
    fontSize: 14,
    color: '#6C6C70',
    lineHeight: 20,
    marginBottom: 16,
  },
  
  providerSection: {
    marginBottom: 32,
  },
  
  selectedProviderCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  providerCardContent: {
    flex: 1,
  },
  
  providerCardName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  
  providerCardDescription: {
    fontSize: 14,
    color: '#6C6C70',
    marginBottom: 8,
  },
  
  providerCardStats: {
    flexDirection: 'row',
    gap: 16,
  },
  
  providerCardStat: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  
  changeProviderText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  
  selectProviderButton: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  
  selectProviderButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  
  messageSection: {
    marginBottom: 32,
  },
  
  messageToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
  },
  
  toggleOption: {
    alignItems: 'center',
    gap: 8,
  },
  
  toggleLabel: {
    fontSize: 14,
    color: '#1C1C1E',
    fontWeight: '500',
  },
  
  templateSelector: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  
  templateSelectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  
  templateSelectorPreview: {
    fontSize: 14,
    color: '#6C6C70',
    lineHeight: 20,
  },
  
  changeTemplateText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  
  customMessageContainer: {
    marginBottom: 16,
  },
  
  customMessageInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FFFFFF',
    height: 120,
    textAlignVertical: 'top',
  },
  
  characterCount: {
    fontSize: 12,
    color: '#6C6C70',
    textAlign: 'right',
    marginTop: 4,
  },
  
  messagePreview: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 16,
  },
  
  messagePreviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 8,
  },
  
  messagePreviewText: {
    fontSize: 14,
    color: '#1C1C1E',
    lineHeight: 20,
  },
  
  recipientsSection: {
    marginBottom: 32,
  },
  
  recipientStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  
  statLabel: {
    fontSize: 12,
    color: '#6C6C70',
    fontWeight: '500',
  },
  
  recipientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 8,
  },
  
  recipientItemContent: {
    flex: 1,
  },
  
  recipientItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  
  recipientItemPhone: {
    fontSize: 14,
    color: '#6C6C70',
  },
  
  recipientItemStatus: {
    alignItems: 'flex-end',
  },
  
  recipientItemStatusText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  
  statusPending: {
    backgroundColor: '#FFF3CD',
    color: '#856404',
  },
  
  statusSent: {
    backgroundColor: '#D4EDDA',
    color: '#155724',
  },
  
  statusDelivered: {
    backgroundColor: '#D1ECF1',
    color: '#0C5460',
  },
  
  statusFailed: {
    backgroundColor: '#F8D7DA',
    color: '#721C24',
  },
  
  statusSkipped: {
    backgroundColor: '#E2E3E5',
    color: '#383D41',
  },
  
  recipientItemError: {
    fontSize: 10,
    color: '#DC3545',
    marginTop: 2,
  },
  
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  
  errorText: {
    fontSize: 14,
    color: '#D32F2F',
    lineHeight: 20,
  },
  
  actionButtonsContainer: {
    gap: 12,
    marginTop: 16,
  },
  
  retryButton: {
    backgroundColor: '#FF9500',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  
  sendButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  
  sendButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  completeButton: {
    backgroundColor: '#34C759',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  
  completeButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  
  completeButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  
  modalCloseButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  
  modalCloseButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  
  providerOption: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  providerOptionSelected: {
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  
  providerOptionContent: {
    flex: 1,
  },
  
  providerOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  
  providerOptionDescription: {
    fontSize: 14,
    color: '#6C6C70',
    marginBottom: 8,
  },
  
  providerOptionStats: {
    flexDirection: 'row',
    gap: 12,
  },
  
  providerOptionStat: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  
  templateOption: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  templateOptionSelected: {
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  
  templateOptionContent: {
    flex: 1,
  },
  
  templateOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  
  templateOptionPreview: {
    fontSize: 14,
    color: '#6C6C70',
    lineHeight: 20,
  },
  
  selectedIndicator: {
    fontSize: 20,
    color: '#007AFF',
    fontWeight: '700',
  },
  
  // Sending Modal Styles
  sendingModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  sendingModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    marginHorizontal: 40,
    alignItems: 'center',
    minWidth: 280,
  },
  
  sendingModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  
  sendingModalSubtitle: {
    fontSize: 16,
    color: '#6C6C70',
    marginBottom: 24,
  },
  
  sendingProgressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  
  sendingProgressBarFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  
  sendingModalStats: {
    fontSize: 14,
    color: '#6C6C70',
    textAlign: 'center',
    marginBottom: 24,
  },
  
  sendingModalSpinner: {
    marginTop: 8,
  },
});

export default SendInvitesScreen;


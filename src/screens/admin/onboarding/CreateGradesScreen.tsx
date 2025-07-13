/**
 * @fileoverview CreateGradesScreen - Grade Creation and Management Interface
 * 
 * This screen provides administrators with the ability to create and manage
 * grade levels within their educational system. It serves as the first step
 * in the admin onboarding process, establishing the academic structure
 * before learner enrollment and invitation distribution.
 * 
 * Features:
 * - Dynamic grade creation with validation
 * - Pre-defined grade templates (South African Education System)
 * - Real-time validation and error handling
 * - Accessibility compliance (WCAG 2.1 AA)
 * - Responsive design for multiple screen sizes
 * 
 * @author Admin Onboarding Team
 * @version 1.0.1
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
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { AdminOnboardingStackParamList } from './AdminOnboardingNavigator';

type CreateGradesScreenNavigationProp = StackNavigationProp<
  AdminOnboardingStackParamList,
  'CreateGrades'
>;

type CreateGradesScreenRouteProp = RouteProp<
  AdminOnboardingStackParamList,
  'CreateGrades'
>;

interface CreateGradesScreenProps {
  navigation: CreateGradesScreenNavigationProp;
  route: CreateGradesScreenRouteProp;
}

interface Grade {
  id: string;
  name: string;
  description?: string;
  order: number;
  isActive: boolean;
}

const GRADE_TEMPLATES = {
  FOUNDATION_PHASE: [
    { name: 'Grade R', description: 'Reception Year - Introduction to formal schooling (Ages 5-6)' },
    { name: 'Grade 1', description: 'Foundation Phase - Early primary school (Ages 6-7)' },
    { name: 'Grade 2', description: 'Foundation Phase - Early primary school (Ages 7-8)' },
    { name: 'Grade 3', description: 'Foundation Phase - Early primary school (Ages 8-9)' },
  ],
  
  INTERMEDIATE_PHASE: [
    { name: 'Grade 4', description: 'Intermediate Phase - Middle primary school (Ages 9-10)' },
    { name: 'Grade 5', description: 'Intermediate Phase - Middle primary school (Ages 10-11)' },
    { name: 'Grade 6', description: 'Intermediate Phase - Middle primary school (Ages 11-12)' },
  ],
  
  SENIOR_PHASE: [
    { name: 'Grade 7', description: 'Senior Phase - Lower secondary school (Ages 12-13)' },
    { name: 'Grade 8', description: 'Senior Phase - Lower secondary school (Ages 13-14)' },
    { name: 'Grade 9', description: 'Senior Phase - Lower secondary school (Ages 14-15)' },
  ],
  
  FET_PHASE: [
    { name: 'Grade 10', description: 'Further Education and Training Phase (Ages 15-16)' },
    { name: 'Grade 11', description: 'Further Education and Training Phase (Ages 16-17)' },
    { name: 'Grade 12', description: 'Further Education and Training Phase - Matric (Ages 17-18)' },
  ],
  
  COMPLETE_SA_SYSTEM: [
    { name: 'Grade R', description: 'Reception Year - Introduction to formal schooling (Ages 5-6)' },
    { name: 'Grade 1', description: 'Foundation Phase - Early primary school (Ages 6-7)' },
    { name: 'Grade 2', description: 'Foundation Phase - Early primary school (Ages 7-8)' },
    { name: 'Grade 3', description: 'Foundation Phase - Early primary school (Ages 8-9)' },
    { name: 'Grade 4', description: 'Intermediate Phase - Middle primary school (Ages 9-10)' },
    { name: 'Grade 5', description: 'Intermediate Phase - Middle primary school (Ages 10-11)' },
    { name: 'Grade 6', description: 'Intermediate Phase - Middle primary school (Ages 11-12)' },
    { name: 'Grade 7', description: 'Senior Phase - Lower secondary school (Ages 12-13)' },
    { name: 'Grade 8', description: 'Senior Phase - Lower secondary school (Ages 13-14)' },
    { name: 'Grade 9', description: 'Senior Phase - Lower secondary school (Ages 14-15)' },
    { name: 'Grade 10', description: 'Further Education and Training Phase (Ages 15-16)' },
    { name: 'Grade 11', description: 'Further Education and Training Phase (Ages 16-17)' },
    { name: 'Grade 12', description: 'Further Education and Training Phase - Matric (Ages 17-18)' },
  ],
  
  // ADDED NEW TEMPLATES HERE
  GRADES_0_7: [
    { name: 'Grade R', description: 'Reception Year - Introduction to formal schooling (Ages 5-6)' },
    { name: 'Grade 1', description: 'Foundation Phase - Early primary school (Ages 6-7)' },
    { name: 'Grade 2', description: 'Foundation Phase - Early primary school (Ages 7-8)' },
    { name: 'Grade 3', description: 'Foundation Phase - Early primary school (Ages 8-9)' },
    { name: 'Grade 4', description: 'Intermediate Phase - Middle primary school (Ages 9-10)' },
    { name: 'Grade 5', description: 'Intermediate Phase - Middle primary school (Ages 10-11)' },
    { name: 'Grade 6', description: 'Intermediate Phase - Middle primary school (Ages 11-12)' },
    { name: 'Grade 7', description: 'Senior Phase - Lower secondary school (Ages 12-13)' },
  ],
  
  GRADES_8_12: [
    { name: 'Grade 8', description: 'Senior Phase - Lower secondary school (Ages 13-14)' },
    { name: 'Grade 9', description: 'Senior Phase - Lower secondary school (Ages 14-15)' },
    { name: 'Grade 10', description: 'Further Education and Training Phase (Ages 15-16)' },
    { name: 'Grade 11', description: 'Further Education and Training Phase (Ages 16-17)' },
    { name: 'Grade 12', description: 'Further Education and Training Phase - Matric (Ages 17-18)' },
  ],
  
  GRADES_0_12: [
    { name: 'Grade R', description: 'Reception Year - Introduction to formal schooling (Ages 5-6)' },
    { name: 'Grade 1', description: 'Foundation Phase - Early primary school (Ages 6-7)' },
    { name: 'Grade 2', description: 'Foundation Phase - Early primary school (Ages 7-8)' },
    { name: 'Grade 3', description: 'Foundation Phase - Early primary school (Ages 8-9)' },
    { name: 'Grade 4', description: 'Intermediate Phase - Middle primary school (Ages 9-10)' },
    { name: 'Grade 5', description: 'Intermediate Phase - Middle primary school (Ages 10-11)' },
    { name: 'Grade 6', description: 'Intermediate Phase - Middle primary school (Ages 11-12)' },
    { name: 'Grade 7', description: 'Senior Phase - Lower secondary school (Ages 12-13)' },
    { name: 'Grade 8', description: 'Senior Phase - Lower secondary school (Ages 13-14)' },
    { name: 'Grade 9', description: 'Senior Phase - Lower secondary school (Ages 14-15)' },
    { name: 'Grade 10', description: 'Further Education and Training Phase (Ages 15-16)' },
    { name: 'Grade 11', description: 'Further Education and Training Phase (Ages 16-17)' },
    { name: 'Grade 12', description: 'Further Education and Training Phase - Matric (Ages 17-18)' },
  ],
  
  PROFESSIONAL: [
    { name: 'Beginner', description: 'Entry level learners' },
    { name: 'Intermediate', description: 'Intermediate skill level' },
    { name: 'Advanced', description: 'Advanced skill level' },
    { name: 'Expert', description: 'Expert level proficiency' },
  ],
};

const CreateGradesScreen: React.FC<CreateGradesScreenProps> = ({
  navigation,
  route,
}) => {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [currentGradeName, setCurrentGradeName] = useState<string>('');
  const [currentGradeDescription, setCurrentGradeDescription] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState<boolean>(false);

  const gradeNameInputRef = useRef<TextInput>(null);
  const gradeDescriptionInputRef = useRef<TextInput>(null);
  const { width: screenWidth } = Dimensions.get('window');

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setIsScreenReaderEnabled);
    
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsScreenReaderEnabled
    );
    
    return () => subscription?.remove();
  }, []);
  
  useEffect(() => {
    if (currentGradeName.length > 0 && errorMessage) {
      setErrorMessage('');
    }
  }, [currentGradeName, errorMessage]);
  
  const validateGradeName = useCallback((name: string): string | null => {
    if (!name.trim()) return 'Grade name is required';
    if (name.trim().length < 2) return 'Grade name must be at least 2 characters long';
    if (name.trim().length > 50) return 'Grade name must be less than 50 characters';
    
    const isDuplicate = grades.some(
      grade => grade.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (isDuplicate) return 'A grade with this name already exists';
    
    const invalidChars = /[<>\"'&]/;
    if (invalidChars.test(name)) return 'Grade name contains invalid characters';
    
    return null;
  }, [grades]);
  
  const validateGradeDescription = useCallback((description: string): string | null => {
    if (description && description.length > 200) return 'Description must be less than 200 characters';
    
    const invalidChars = /[<>\"'&]/;
    if (description && invalidChars.test(description)) return 'Description contains invalid characters';
    
    return null;
  }, []);
  
  const generateGradeId = useCallback((): string => {
    return `grade_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  }, []);
  
  const addGrade = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');
      
      const nameError = validateGradeName(currentGradeName);
      if (nameError) {
        setErrorMessage(nameError);
        gradeNameInputRef.current?.focus();
        return;
      }
      
      const descriptionError = validateGradeDescription(currentGradeDescription);
      if (descriptionError) {
        setErrorMessage(descriptionError);
        gradeDescriptionInputRef.current?.focus();
        return;
      }
      
      const newGrade: Grade = {
        id: generateGradeId(),
        name: currentGradeName.trim(),
        description: currentGradeDescription.trim() || undefined,
        order: grades.length + 1,
        isActive: true,
      };
      
      setGrades(prevGrades => [...prevGrades, newGrade]);
      setCurrentGradeName('');
      setCurrentGradeDescription('');
      
      if (isScreenReaderEnabled) {
        AccessibilityInfo.announceForAccessibility(`Grade ${newGrade.name} added successfully`);
      }
      
      setTimeout(() => gradeNameInputRef.current?.focus(), 100);
      
    } catch (error) {
      console.error('Error adding grade:', error);
      setErrorMessage('Failed to add grade. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [
    currentGradeName,
    currentGradeDescription,
    grades,
    validateGradeName,
    validateGradeDescription,
    generateGradeId,
    isScreenReaderEnabled,
  ]);
  
  const removeGrade = useCallback((gradeId: string) => {
    Alert.alert(
      'Remove Grade',
      'Are you sure you want to remove this grade? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setGrades(prevGrades => 
              prevGrades
                .filter(grade => grade.id !== gradeId)
                .map((grade, index) => ({ ...grade, order: index + 1 }))
            );
            
            if (isScreenReaderEnabled) {
              AccessibilityInfo.announceForAccessibility('Grade removed');
            }
          },
        },
      ]
    );
  }, [isScreenReaderEnabled]);
  
  const getTemplateDisplayName = (templateKey: string): string => {
    const displayNames: { [key: string]: string } = {
      'FOUNDATION_PHASE': 'Foundation Phase (Grades R-3)',
      'INTERMEDIATE_PHASE': 'Intermediate Phase (Grades 4-6)',
      'SENIOR_PHASE': 'Senior Phase (Grades 7-9)',
      'FET_PHASE': 'FET Phase (Grades 10-12)',
      'COMPLETE_SA_SYSTEM': 'Complete SA System (Grades R-12)',
      'GRADES_0_7': 'Grades 0-7',
      'GRADES_8_12': 'Grades 8-12',
      'GRADES_0_12': 'Grades 0-12',
      'PROFESSIONAL': 'Professional Development'
    };
    
    return displayNames[templateKey] || templateKey.replace('_', ' ');
  };
  
  const applyTemplate = useCallback((templateKey: string) => {
    const template = GRADE_TEMPLATES[templateKey as keyof typeof GRADE_TEMPLATES];
    if (!template) return;
    
    Alert.alert(
      'Apply Template',
      `This will replace your current grades with the ${getTemplateDisplayName(templateKey)} template. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply',
          onPress: () => {
            const templateGrades: Grade[] = template.map((grade, index) => ({
              id: generateGradeId(),
              name: grade.name,
              description: grade.description,
              order: index + 1,
              isActive: true,
            }));
            
            setGrades(templateGrades);
            setSelectedTemplate(templateKey);
            
            if (isScreenReaderEnabled) {
              AccessibilityInfo.announceForAccessibility(
                `${getTemplateDisplayName(templateKey)} template applied with ${templateGrades.length} grades`
              );
            }
          },
        },
      ]
    );
  }, [generateGradeId, isScreenReaderEnabled]);
  
  const proceedToNextScreen = useCallback(async () => {
    if (grades.length === 0) {
      Alert.alert(
        'No Grades Created',
        'Please create at least one grade before proceeding.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      navigation.navigate('UploadLearners', {
        gradeIds: grades.map(grade => grade.id),
        gradesCreated: true,
      });
    } catch (error) {
      console.error('Error proceeding to next screen:', error);
      Alert.alert('Error', 'Failed to save grades. Please try again.', [{ text: 'OK' }]);
    } finally {
      setIsLoading(false);
    }
  }, [grades, navigation]);
  
  const renderTemplateSection = () => (
    <View style={styles.templateSection}>
      <Text style={styles.sectionTitle}>South African Education System Templates</Text>
      <Text style={styles.sectionDescription}>
        Choose from the official Department of Basic Education grade structures
      </Text>
      
      <View style={styles.templateButtonContainer}>
        {Object.keys(GRADE_TEMPLATES).map((templateKey) => (
          <TouchableOpacity
            key={templateKey}
            style={[
              styles.templateButton,
              selectedTemplate === templateKey && styles.templateButtonSelected,
            ]}
            onPress={() => applyTemplate(templateKey)}
            accessibilityRole="button"
            accessibilityLabel={`Apply ${getTemplateDisplayName(templateKey)} template`}
            accessibilityHint={`Replaces current grades with ${getTemplateDisplayName(templateKey)} structure`}
          >
            <Text
              style={[
                styles.templateButtonText,
                selectedTemplate === templateKey && styles.templateButtonTextSelected,
              ]}
            >
              {getTemplateDisplayName(templateKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
  
  const renderGradeCreationSection = () => (
    <View style={styles.gradeCreationSection}>
      <Text style={styles.sectionTitle}>Create Custom Grades</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Grade Name *</Text>
        <TextInput
          ref={gradeNameInputRef}
          style={[styles.textInput, errorMessage && styles.textInputError]}
          value={currentGradeName}
          onChangeText={setCurrentGradeName}
          placeholder="Enter grade name (e.g., Grade R, Grade 1)"
          placeholderTextColor="#999999"
          maxLength={50}
          returnKeyType="next"
          onSubmitEditing={() => gradeDescriptionInputRef.current?.focus()}
          accessibilityLabel="Grade name"
          accessibilityHint="Enter the name for this grade level"
          blurOnSubmit={false}
        />
      </View>
      
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Description (Optional)</Text>
        <TextInput
          ref={gradeDescriptionInputRef}
          style={[styles.textInput, styles.textInputMultiline]}
          value={currentGradeDescription}
          onChangeText={setCurrentGradeDescription}
          placeholder="Enter grade description (e.g., Foundation Phase - Ages 5-6)"
          placeholderTextColor="#999999"
          maxLength={200}
          multiline
          numberOfLines={3}
          returnKeyType="done"
          onSubmitEditing={addGrade}
          accessibilityLabel="Grade description"
          accessibilityHint="Optional description for this grade level"
        />
      </View>
      
      {errorMessage && (
        <Text style={styles.errorText} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      )}
      
      <TouchableOpacity
        style={[
          styles.addButton,
          (!currentGradeName.trim() || isLoading) && styles.addButtonDisabled,
        ]}
        onPress={addGrade}
        disabled={!currentGradeName.trim() || isLoading}
        accessibilityRole="button"
        accessibilityLabel="Add grade"
        accessibilityHint="Adds the grade to your list"
        accessibilityState={{ disabled: !currentGradeName.trim() || isLoading }}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.addButtonText}>Add Grade</Text>
        )}
      </TouchableOpacity>
    </View>
  );
  
  const renderGradesList = () => {
    if (grades.length === 0) {
      return (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>
            No grades created yet. Add your first grade above or use a template from the South African education system.
          </Text>
        </View>
      );
    }
    
    return (
      <View style={styles.gradesListSection} accessibilityRole="list">
        <Text style={styles.sectionTitle}>
          Created Grades ({grades.length})
        </Text>
        
        {grades.map((grade) => (
          <View key={grade.id} style={styles.gradeItem}>
            <View style={styles.gradeItemContent}>
              <Text 
                style={styles.gradeItemName}
                accessibilityRole="text"
              >
                {grade.name}
              </Text>
              {grade.description && (
                <Text 
                  style={styles.gradeItemDescription}
                  accessibilityRole="text"
                >
                  {grade.description}
                </Text>
              )}
            </View>
            
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removeGrade(grade.id)}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${grade.name}`}
              accessibilityHint="Removes this grade from the list"
            >
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };
  
  const renderContinueButton = () => (
    <TouchableOpacity
      style={[
        styles.continueButton,
        (grades.length === 0 || isLoading) && styles.continueButtonDisabled,
      ]}
      onPress={proceedToNextScreen}
      disabled={grades.length === 0 || isLoading}
      accessibilityRole="button"
      accessibilityLabel="Continue to upload learners"
      accessibilityHint="Proceeds to the next step in the onboarding process"
      accessibilityState={{ disabled: grades.length === 0 || isLoading }}
    >
      {isLoading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Text style={styles.continueButtonText}>
          Continue to Upload Learners
        </Text>
      )}
    </TouchableOpacity>
  );
  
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
        <View style={styles.headerSection}>
          <Text style={styles.headerTitle}>Create Grades</Text>
          <Text style={styles.headerDescription}>
            Set up the grade levels for your South African educational system. 
            Choose from the official Department of Basic Education structure or create custom grades.
          </Text>
        </View>
        
        {renderTemplateSection()}
        {renderGradeCreationSection()}
        {renderGradesList()}
        {renderContinueButton()}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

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
  templateSection: {
    marginBottom: 32,
  },
  templateButtonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  templateButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    minWidth: '48%',
  },
  templateButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  templateButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
    textAlign: 'center',
  },
  templateButtonTextSelected: {
    color: '#FFFFFF',
  },
  gradeCreationSection: {
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FFFFFF',
  },
  textInputMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  textInputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    marginTop: 4,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  addButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  gradesListSection: {
    marginBottom: 32,
  },
  gradeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 8,
  },
  gradeItemContent: {
    flex: 1,
  },
  gradeItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  gradeItemDescription: {
    fontSize: 14,
    color: '#6C6C70',
    lineHeight: 20,
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 6,
  },
  removeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  emptyStateContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6C6C70',
    textAlign: 'center',
    lineHeight: 24,
  },
  continueButton: {
    backgroundColor: '#34C759',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    minHeight: 52,
  },
  continueButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default CreateGradesScreen;
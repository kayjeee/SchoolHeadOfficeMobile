// src/screens/admin/onboarding/UploadLearnersScreen.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  ActivityIndicator,
} from 'react-native';
// Removed: import { useMutation } from '@apollo/client'; // No longer directly using useMutation for file uploads
// Updated import: Changed from 'react-native-document-picker' to '@react-native-documents/picker'
import DocumentPicker from '@react-native-documents/picker';
import RNFS from 'react-native-fs'; // Still useful for reading file content if needed, though DocumentPicker.pickSingle with copyTo might suffice for URI
import { nasaLog } from '../../../../auth/nasaLogger';
import { getCurrentTokenState } from '../../../../apollo/client'; // Import to get the current auth token

// GraphQL imports - UPLOAD_LEARNERS will be used as a string for manual fetch
import {
  UPLOAD_LEARNERS, // The gql string itself
  UploadLearnersResponse, // Still useful for type checking the response structure
  UploadLearnersResult,
  SuccessfulLearner,
  defaultUploadLearnersErrorHandler,
  formatUploadResult,
  validateUploadFile,
  prepareFileForUpload,
  extractUploadErrors,
} from '../../../graphql/mutations/uploadLearners';

// ==================================================================================
// TYPE DEFINITIONS
// ==================================================================================
interface Grade {
  id: string;
  name: string;
}

interface SchoolClass {
  id: string;
  name: string;
  gradeId: string;
  description?: string;
  teacher?: string;
}

interface Learner {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  gradeId: string;
  classId?: string;
  studentId?: string;
  notes?: string;
}

enum UploadMode {
  SINGLE = 'single',
  BULK = 'bulk',
}

enum AssignmentMode {
  GRADE = 'grade',
  CLASS = 'class',
}

interface UploadLearnersScreenProps {
  navigation: any;
  route: any;
}

// ==================================================================================
// CONSTANTS
// ==================================================================================
const MODULE_TAG = 'UPLOAD_LEARNERS_SCREEN';
const GRAPHQL_ENDPOINT = 'http://10.0.2.2:4000/graphql'; // Define GraphQL endpoint locally for fetch

const CLASS_TEMPLATES = {
  PRIMARY: [
    { name: 'Class A', description: 'Primary classroom' },
    { name: 'Class B', description: 'Primary classroom' },
    { name: 'Class C', description: 'Primary classroom' },
  ],
  SECONDARY: [
    { name: 'Section A', description: 'Secondary classroom' },
    { name: 'Section B', description: 'Secondary classroom' },
    { name: 'Section C', description: 'Secondary classroom' },
  ],
  SPECIAL_NEEDS: [
    { name: 'Support Group 1', description: 'Special needs classroom' },
    { name: 'Support Group 2', description: 'Special needs classroom' },
  ],
};

// ==================================================================================
// MAIN COMPONENT
// ==================================================================================
const UploadLearnersScreen: React.FC<UploadLearnersScreenProps> = ({ navigation, route }) => {
  // State management
  const [uploadMode, setUploadMode] = useState<UploadMode>(UploadMode.SINGLE);
  const [assignmentMode, setAssignmentMode] = useState<AssignmentMode>(AssignmentMode.GRADE);
  const [learners, setLearners] = useState<Learner[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [currentLearner, setCurrentLearner] = useState<Partial<Learner>>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    gradeId: '',
    classId: '',
  });
  const [currentClass, setCurrentClass] = useState<Partial<SchoolClass>>({
    name: '',
    gradeId: '',
  });
  const [availableGrades] = useState<Grade[]>([
    { id: 'grade1', name: 'Grade 1' },
    { id: 'grade2', name: 'Grade 2' },
    { id: 'grade3', name: 'Grade 3' },
    { id: 'grade4', name: 'Grade 4' },
    { id: 'grade5', name: 'Grade 5' },
  ]);
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [showGradeDropdown, setShowGradeDropdown] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');

  // Refs
  const firstNameInputRef = useRef<TextInput>(null);
  const lastNameInputRef = useRef<TextInput>(null);
  const emailInputRef = useRef<TextInput>(null);
  const phoneInputRef = useRef<TextInput>(null);

  // ==================================================================================
  // INITIALIZATION
  // ==================================================================================
  useEffect(() => {
    nasaLog('DEBUG', MODULE_TAG, 'Initializing classes from templates.');
    if (availableGrades.length > 0 && classes.length === 0) {
      const defaultClasses: SchoolClass[] = [];
      availableGrades.forEach(grade => {
        CLASS_TEMPLATES.PRIMARY.forEach(template => {
          defaultClasses.push({
            id: `class_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
            name: `${grade.name} ${template.name}`,
            gradeId: grade.id,
            description: template.description,
          });
        });
      });
      setClasses(defaultClasses);

      // Set default class for learner entry
      if (defaultClasses.length > 0) {
        setCurrentLearner(prev => ({
          ...prev,
          classId: defaultClasses[0].id,
          gradeId: defaultClasses[0].gradeId
        }));
      }
      nasaLog('INFO', MODULE_TAG, 'Default classes initialized.', { count: defaultClasses.length });
    }
  }, [availableGrades, classes.length]);

  // ==================================================================================
  // UTILITY FUNCTIONS
  // ==================================================================================
  const generateClassId = () => `class_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const generateLearnerId = () => `learner_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  const clearErrors = () => {
    setErrorMessages([]);
  };

  const setError = (error: string) => {
    setErrorMessages([error]);
  };

  // ==================================================================================
  // CLASS MANAGEMENT FUNCTIONS
  // ==================================================================================
  const addClass = () => {
    if (!currentClass.name?.trim() || !currentClass.gradeId) {
      setError('Please provide a class name and select a grade.');
      nasaLog('WARN', MODULE_TAG, 'Attempted to add class with missing information.', { currentClass });
      return;
    }

    const newClass: SchoolClass = {
      id: generateClassId(),
      name: currentClass.name.trim(),
      gradeId: currentClass.gradeId,
      description: currentClass.description?.trim(),
      teacher: currentClass.teacher?.trim(),
    };

    setClasses(prev => [...prev, newClass]);
    setCurrentClass({
      name: '',
      gradeId: availableGrades[0]?.id || '',
      description: '',
      teacher: '',
    });
    clearErrors();
    nasaLog('INFO', MODULE_TAG, 'New class added.', { newClass });
  };

  const applyClassTemplate = (templateKey: string, gradeId: string) => {
    const template = CLASS_TEMPLATES[templateKey as keyof typeof CLASS_TEMPLATES];
    if (!template) {
      nasaLog('WARN', MODULE_TAG, 'Invalid class template key provided.', { templateKey });
      return;
    }

    const grade = availableGrades.find(g => g.id === gradeId);
    if (!grade) {
      setError('Please select a grade before applying a template.');
      nasaLog('WARN', MODULE_TAG, 'Attempted to apply class template without selecting a grade.', { gradeId });
      return;
    }

    const newClasses: SchoolClass[] = template.map(templateClass => ({
      id: generateClassId(),
      name: `${grade.name} ${templateClass.name}`,
      description: templateClass.description,
      gradeId: grade.id,
    }));

    setClasses(prev => [...prev, ...newClasses]);
    clearErrors();
    nasaLog('INFO', MODULE_TAG, 'Class template applied.', { templateKey, gradeId, newClassesCount: newClasses.length });
  };

  // ==================================================================================
  // LEARNER MANAGEMENT FUNCTIONS
  // ==================================================================================
  const addSingleLearner = () => {
    if (!currentLearner.firstName || !currentLearner.lastName || !currentLearner.email) {
      setError('Please fill in all required fields (First Name, Last Name, Email).');
      nasaLog('WARN', MODULE_TAG, 'Attempted to add single learner with missing required fields.', { currentLearner });
      return;
    }

    const newLearner: Learner = {
      id: generateLearnerId(),
      firstName: currentLearner.firstName.trim(),
      lastName: currentLearner.lastName?.trim() || '',
      email: currentLearner.email.trim(),
      phoneNumber: currentLearner.phoneNumber?.trim(),
      gradeId: currentLearner.gradeId || '',
      classId: currentLearner.classId,
      studentId: currentLearner.studentId?.trim(),
      notes: currentLearner.notes?.trim(),
    };

    setLearners(prev => [...prev, newLearner]);
    setCurrentLearner({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      gradeId: '',
      classId: '',
      studentId: '',
      notes: '',
    });
    clearErrors();
    nasaLog('INFO', MODULE_TAG, 'Single learner added.', { learnerId: newLearner.id, email: newLearner.email });

    // Focus on first name input for next entry
    firstNameInputRef.current?.focus();
  };

  const removeLearner = (learnerId: string) => {
    setLearners(prev => prev.filter(learner => learner.id !== learnerId));
    nasaLog('INFO', MODULE_TAG, 'Learner removed.', { learnerId });
  };

  // ==================================================================================
  // BULK UPLOAD FUNCTIONS (Manual Fetch with FormData)
  // ==================================================================================
  const handleBulkUpload = async () => {
    nasaLog('INFO', MODULE_TAG, 'Initiating bulk learner upload process via manual fetch.');
    setUploading(true);
    setUploadStatus('Selecting file...');
    clearErrors();

    try {
      // Validate grade selection
      const selectedGrade = availableGrades.find(g => g.id === currentLearner.gradeId);
      if (!selectedGrade) {
        setError('Please select a grade to associate the uploaded learners with.');
        setUploadStatus('Upload cancelled: No grade selected.');
        nasaLog('WARN', MODULE_TAG, 'Bulk upload aborted: No grade selected for association.');
        setUploading(false);
        return;
      }

      // Pick document
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.xlsx, DocumentPicker.types.xls],
        copyTo: 'cachesDirectory', // Copies file to a temp location accessible by URI
      });

      nasaLog('DEBUG', MODULE_TAG, 'Document picker result.', {
        uri: res.uri,
        name: res.name,
        type: res.type,
        size: res.size
      });

      if (!res.uri) {
        nasaLog('INFO', MODULE_TAG, 'Document picker cancelled by user.');
        setUploadStatus('File selection cancelled.');
        setUploading(false);
        return;
      }

      // Validate file using the helper function
      const validation = validateUploadFile(res);
      if (!validation.isValid) {
        setError(validation.error || 'Invalid file selected.');
        setUploadStatus('Upload cancelled: Invalid file.');
        nasaLog('WARN', MODULE_TAG, 'File validation failed.', { error: validation.error });
        setUploading(false);
        return;
      }

      setUploadStatus(`Preparing file: ${res.name}...`);

      // Construct FormData for GraphQL multipart request
      const formData = new FormData();

      // Operations part (GraphQL query and variables)
      formData.append('operations', JSON.stringify({
        query: UPLOAD_LEARNERS.loc?.source.body, // Get the raw GraphQL query string
        variables: {
          file: null, // Placeholder for the file, will be mapped below
          gradeId: selectedGrade.id,
        }
      }));

      // Map part (tells the server how to map files to variables)
      formData.append('map', JSON.stringify({
        '0': ['variables.file'], // '0' refers to the index of the file in the subsequent parts
      }));

      // File part (the actual file data)
      formData.append('0', {
        uri: res.uri,
        name: res.name || 'upload.xlsx',
        type: res.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        // size: res.size, // Size is optional for FormData, but good for debugging
      });

      nasaLog('INFO', MODULE_TAG, 'Attempting to upload file via fetch to GraphQL endpoint.', {
        filename: res.name,
        fileType: res.type,
        fileSize: res.size,
        gradeId: selectedGrade.id,
      });

      setUploadStatus(`Uploading ${res.name}...`);

      // Get auth token from Apollo Client's current state
      const { isAuthenticated, token } = getCurrentTokenState(); // Destructure token here
      let headers: HeadersInit = {
        'Content-Type': 'multipart/form-data', // Important for file uploads
      };

      if (isAuthenticated && token) { // Check if token exists
           headers = {
             ...headers,
             'Authorization': `Bearer ${token}`,
           };
      } else {
         nasaLog('WARN', MODULE_TAG, 'Authentication token not available for file upload, proceeding without it.');
      }

      // Perform the fetch call
      const response = await fetch(GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: headers,
        body: formData,
      });

      const responseJson: UploadLearnersResponse = await response.json();

      if (response.ok && responseJson.uploadLearners) {
        // Handle successful GraphQL response
        const result: UploadLearnersResult = responseJson.uploadLearners;
        nasaLog('INFO', MODULE_TAG, 'GraphQL mutation response received.', { result });
        setUploadStatus(formatUploadResult(result));

        if (result.errors && result.errors.length > 0) {
          setErrorMessages(result.errors);
        } else {
          setErrorMessages([]);
        }

        if (result.successfulLearners) {
          const mappedLearners: Learner[] = result.successfulLearners.map((learner: SuccessfulLearner) => ({
            id: learner.id,
            firstName: learner.firstName,
            lastName: learner.lastName,
            email: learner.email,
            phoneNumber: learner.phoneNumber,
            gradeId: learner.gradeId,
            classId: learner.classId,
            studentId: learner.accessionNumber,
          }));
          setLearners(prev => [...prev, ...mappedLearners]);
        }
      } else {
        // Handle HTTP errors or GraphQL errors not caught by Apollo Client's onError link
        const errorDetails = responseJson.errors || [{ message: 'Unknown GraphQL error' }];
        nasaLog('ERROR', MODULE_TAG, 'GraphQL response indicates error.', {
          httpStatus: response.status,
          responseBody: responseJson,
          errorDetails
        });
        const errorMessage = defaultUploadLearnersErrorHandler({ graphQLErrors: errorDetails, networkError: null });
        setUploadStatus(`❌ Upload failed: ${errorMessage}`);
        setErrorMessages(extractUploadErrors({ graphQLErrors: errorDetails, networkError: null }));
      }

    } catch (err: any) {
      if (DocumentPicker.isCancel(err)) {
        nasaLog('INFO', MODULE_TAG, 'Document picker cancelled by user.', { error: err.message });
        setUploadStatus('File selection cancelled.');
      } else {
        nasaLog('ERROR', MODULE_TAG, 'Error during bulk upload process.', {
          errorMessage: err.message,
          stack: err.stack,
          errorObject: err,
        });
        const errorMessage = defaultUploadLearnersErrorHandler(err);
        setUploadStatus(`❌ Upload failed: ${errorMessage}`);
        setErrorMessages(extractUploadErrors(err));
      }
    } finally {
      setUploading(false);
    }
  };

  // ==================================================================================
  // UI COMPONENTS
  // ==================================================================================
  const AssignmentModeSelector = () => (
    <View style={styles.assignmentModeSection}>
      <Text style={styles.sectionTitle}>Assignment Method</Text>
      <View style={styles.modeButtonContainer}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            assignmentMode === AssignmentMode.GRADE && styles.modeButtonSelected,
          ]}
          onPress={() => {
            setAssignmentMode(AssignmentMode.GRADE);
            nasaLog('DEBUG', MODULE_TAG, 'Assignment mode changed to GRADE.');
          }}
        >
          <Text style={[
            styles.modeButtonText,
            assignmentMode === AssignmentMode.GRADE && styles.modeButtonTextSelected,
          ]}>
            By Grade
          </Text>
          <Text style={[
            styles.modeButtonDescription,
            assignmentMode === AssignmentMode.GRADE && styles.modeButtonDescriptionSelected,
          ]}>
            Assign to entire grade
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modeButton,
            assignmentMode === AssignmentMode.CLASS && styles.modeButtonSelected,
          ]}
          onPress={() => {
            setAssignmentMode(AssignmentMode.CLASS);
            nasaLog('DEBUG', MODULE_TAG, 'Assignment mode changed to CLASS.');
          }}
        >
          <Text style={[
            styles.modeButtonText,
            assignmentMode === AssignmentMode.CLASS && styles.modeButtonTextSelected,
          ]}>
            By Class
          </Text>
          <Text style={[
            styles.modeButtonDescription,
            assignmentMode === AssignmentMode.CLASS && styles.modeButtonDescriptionSelected,
          ]}>
            Assign to specific class
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const ClassManager = () => (
    <View style={styles.classManagementSection}>
      <Text style={styles.sectionTitle}>Manage Classes</Text>

      <View style={styles.inputRow}>
        <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.inputLabel}>Class Name *</Text>
          <TextInput
            style={styles.textInput}
            value={currentClass.name || ''}
            onChangeText={(text) => setCurrentClass(prev => ({ ...prev, name: text }))}
            placeholder="Enter class name"
          />
        </View>

        <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.inputLabel}>Grade *</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowGradeDropdown(!showGradeDropdown)}
          >
            <Text style={styles.dropdownText}>
              {availableGrades.find(g => g.id === currentClass.gradeId)?.name || 'Select Grade'}
            </Text>
          </TouchableOpacity>
          {showGradeDropdown && (
            <View style={styles.gradeDropdownContainer}>
              {availableGrades.map(grade => (
                <TouchableOpacity
                  key={grade.id}
                  style={styles.gradeDropdownOption}
                  onPress={() => {
                    setCurrentClass(prev => ({ ...prev, gradeId: grade.id }));
                    setShowGradeDropdown(false);
                    nasaLog('DEBUG', MODULE_TAG, 'Selected grade for class creation.', { gradeId: grade.id });
                  }}
                >
                  <Text>{grade.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      <Text style={styles.subSectionTitle}>Class Templates</Text>
      <View style={styles.templateContainer}>
        {Object.keys(CLASS_TEMPLATES).map(templateKey => (
          <TouchableOpacity
            key={templateKey}
            style={styles.templateButton}
            onPress={() => {
              if (currentClass.gradeId) {
                applyClassTemplate(templateKey, currentClass.gradeId);
              } else {
                setError('Please select a grade first before applying a template.');
                nasaLog('WARN', MODULE_TAG, 'Attempted to apply class template without selected grade.');
              }
            }}
          >
            <Text style={styles.templateButtonText}>{templateKey.replace('_', ' ')}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.addClassButton}
        onPress={addClass}
      >
        <Text style={styles.addClassButtonText}>Add Class</Text>
      </TouchableOpacity>
    </View>
  );

  const UploadModeSelector = () => (
    <View style={styles.modeSection}>
      <Text style={styles.sectionTitle}>Upload Method</Text>
      <View style={styles.modeButtonContainer}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            uploadMode === UploadMode.SINGLE && styles.modeButtonSelected,
          ]}
          onPress={() => {
            setUploadMode(UploadMode.SINGLE);
            nasaLog('DEBUG', MODULE_TAG, 'Upload mode changed to SINGLE.');
          }}
        >
          <Text style={[
            styles.modeButtonText,
            uploadMode === UploadMode.SINGLE && styles.modeButtonTextSelected,
          ]}>
            Single Entry
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modeButton,
            uploadMode === UploadMode.BULK && styles.modeButtonSelected,
          ]}
          onPress={() => {
            setUploadMode(UploadMode.BULK);
            nasaLog('DEBUG', MODULE_TAG, 'Upload mode changed to BULK.');
          }}
        >
          <Text style={[
            styles.modeButtonText,
            uploadMode === UploadMode.BULK && styles.modeButtonTextSelected,
          ]}>
            Bulk Upload
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const GradeClassSelector = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>
        {assignmentMode === AssignmentMode.GRADE ? 'Grade Assignment *' : 'Class Assignment *'}
      </Text>

      {assignmentMode === AssignmentMode.GRADE ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.gradeSelectionContainer}>
            {availableGrades.map((grade) => (
              <TouchableOpacity
                key={grade.id}
                style={[
                  styles.gradeButton,
                  currentLearner.gradeId === grade.id && styles.gradeButtonSelected,
                ]}
                onPress={() => {
                  setCurrentLearner(prev => ({ ...prev, gradeId: grade.id }));
                  nasaLog('DEBUG', MODULE_TAG, 'Selected grade for learner assignment.', { gradeId: grade.id });
                }}
              >
                <Text
                  style={[
                    styles.gradeButtonText,
                    currentLearner.gradeId === grade.id && styles.gradeButtonTextSelected,
                  ]}
                >
                  {grade.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowClassDropdown(!showClassDropdown)}
          >
            <Text style={styles.dropdownText}>
              {classes.find(c => c.id === currentLearner.classId)?.name || 'Select Class'}
            </Text>
          </TouchableOpacity>
          {showClassDropdown && (
            <View style={styles.classDropdownContainer}>
              {classes.map(cls => (
                <TouchableOpacity
                  key={cls.id}
                  style={styles.classDropdownOption}
                  onPress={() => {
                    setCurrentLearner(prev => ({
                      ...prev,
                      classId: cls.id,
                      gradeId: cls.gradeId
                    }));
                    setShowClassDropdown(false);
                    nasaLog('DEBUG', MODULE_TAG, 'Selected class for learner assignment.', { classId: cls.id, gradeId: cls.gradeId });
                  }}
                >
                  <Text>{cls.name}</Text>
                  <Text style={styles.classGradeText}>
                    {availableGrades.find(g => g.id === cls.gradeId)?.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );

  const SingleLearnerForm = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Add Single Learner</Text>

      <View style={styles.inputRow}>
        <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.inputLabel}>First Name *</Text>
          <TextInput
            ref={firstNameInputRef}
            style={styles.textInput}
            value={currentLearner.firstName || ''}
            onChangeText={(text) => setCurrentLearner(prev => ({ ...prev, firstName: text }))}
            placeholder="Enter first name"
            returnKeyType="next"
            onSubmitEditing={() => lastNameInputRef.current?.focus()}
          />
        </View>

        <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.inputLabel}>Last Name *</Text>
          <TextInput
            ref={lastNameInputRef}
            style={styles.textInput}
            value={currentLearner.lastName || ''}
            onChangeText={(text) => setCurrentLearner(prev => ({ ...prev, lastName: text }))}
            placeholder="Enter last name"
            returnKeyType="next"
            onSubmitEditing={() => emailInputRef.current?.focus()}
          />
        </View>
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Email *</Text>
        <TextInput
          ref={emailInputRef}
          style={styles.textInput}
          value={currentLearner.email || ''}
          onChangeText={(text) => setCurrentLearner(prev => ({ ...prev, email: text }))}
          placeholder="Enter email address"
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="next"
          onSubmitEditing={() => phoneInputRef.current?.focus()}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Phone Number</Text>
        <TextInput
          ref={phoneInputRef}
          style={styles.textInput}
          value={currentLearner.phoneNumber || ''}
          onChangeText={(text) => setCurrentLearner(prev => ({ ...prev, phoneNumber: text }))}
          placeholder="Enter phone number"
          keyboardType="phone-pad"
          returnKeyType="done"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Student ID</Text>
        <TextInput
          style={styles.textInput}
          value={currentLearner.studentId || ''}
          onChangeText={(text) => setCurrentLearner(prev => ({ ...prev, studentId: text }))}
          placeholder="Enter student ID (optional)"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Notes</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={currentLearner.notes || ''}
          onChangeText={(text) => setCurrentLearner(prev => ({ ...prev, notes: text }))}
          placeholder="Enter any additional notes"
          multiline
          numberOfLines={3}
        />
      </View>

      <GradeClassSelector />

      <TouchableOpacity
        style={styles.addLearnerButton}
        onPress={addSingleLearner}
      >
        <Text style={styles.addLearnerButtonText}>Add Learner</Text>
      </TouchableOpacity>
    </View>
  );

  const BulkUploadForm = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Bulk Upload Learners</Text>

      <View style={styles.uploadInstructions}>
        <Text style={styles.instructionText}>
          Upload an Excel file (.xlsx or .xls) with learner information. The file should contain columns for:
        </Text>
        <Text style={styles.instructionItem}>• First Name</Text>
        <Text style={styles.instructionItem}>• Last Name</Text>
        <Text style={styles.instructionItem}>• Email</Text>
        <Text style={styles.instructionItem}>• Phone Number (optional)</Text>
        <Text style={styles.instructionItem}>• Student ID (optional)</Text>
      </View>

      <GradeClassSelector />

      <TouchableOpacity
        style={[styles.bulkUploadButton, uploading && styles.bulkUploadButtonDisabled]}
        onPress={handleBulkUpload}
        disabled={uploading || !currentLearner.gradeId} // Disable if uploading or no grade selected
      >
        {uploading ? (
          <View style={styles.uploadingContainer}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.bulkUploadButtonText}>Uploading...</Text>
          </View>
        ) : (
          <Text style={styles.bulkUploadButtonText}>Select Excel File</Text>
        )}
      </TouchableOpacity>

      {uploadStatus !== '' && (
        <View style={styles.uploadStatusContainer}>
          <Text style={styles.uploadStatusText}>{uploadStatus}</Text>
        </View>
      )}
    </View>
  );

  const ErrorDisplay = () => (
    errorMessages.length > 0 && (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Errors:</Text>
        {errorMessages.map((error, index) => (
          <Text key={index} style={styles.errorText}>• {error}</Text>
        ))}
      </View>
    )
  );

  const LearnersList = () => (
    <View style={styles.learnersListSection}>
      <Text style={styles.sectionTitle}>Added Learners ({learners.length})</Text>

      {learners.length === 0 ? (
        <Text style={styles.emptyListText}>No learners added yet.</Text>
      ) : (
        <FlatList
          data={learners}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.learnerItem}>
              <View style={styles.learnerInfo}>
                <Text style={styles.learnerName}>{item.firstName} {item.lastName}</Text>
                <Text style={styles.learnerDetail}>Email: {item.email}</Text>
                {item.phoneNumber && <Text style={styles.learnerDetail}>Phone: {item.phoneNumber}</Text>}
                <Text style={styles.learnerDetail}>Grade: {availableGrades.find(g => g.id === item.gradeId)?.name}</Text>
                {item.classId && <Text style={styles.learnerDetail}>Class: {classes.find(c => c.id === item.classId)?.name}</Text>}
              </View>
              <TouchableOpacity
                style={styles.removeLearnerButton}
                onPress={() => removeLearner(item.id)}
              >
                <Text style={styles.removeLearnerButtonText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          ListFooterComponent={
            <TouchableOpacity
              style={styles.proceedButton}
              onPress={() => {
                // In a real application, you'd likely dispatch another mutation here
                // to persist these learners if they were added via "Single Entry" mode,
                // or navigate to the next step.
                nasaLog('INFO', MODULE_TAG, 'Submitting all added learners.', { count: learners.length });
                // Replaced Alert.alert with a more controlled message or navigation
                setUploadStatus(`Successfully processed ${learners.length} learners!`);
                setLearners([]); // Clear the list after submission or navigation
                setErrorMessages([]); // Clear any previous errors
              }}
              disabled={learners.length === 0}
            >
              <Text style={styles.proceedButtonText}>Submit All Learners</Text>
            </TouchableOpacity>
          }
        />
      )}
    </View>
  );


  // ==================================================================================
  // MAIN RENDER
  // ==================================================================================
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Text style={styles.header}>Upload Learners</Text>
        <Text style={styles.subHeader}>Efficiently add new students to your school or classes.</Text>

        {/* Class Management Section */}
        <ClassManager />

        {/* Upload Mode Selector */}
        <UploadModeSelector />

        <ErrorDisplay />

        {uploadMode === UploadMode.SINGLE && <SingleLearnerForm />}
        {uploadMode === UploadMode.BULK && <BulkUploadForm />}

        <LearnersList />

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// ==================================================================================
// STYLES
// ==================================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC', // Light background for the screen
  },
  scrollViewContent: {
    paddingHorizontal: 20,
    paddingVertical: 25,
    paddingBottom: 100, // Ensure space for keyboard
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50', // Darker text for headers
    marginBottom: 10,
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 16,
    color: '#7F8C8D', // Lighter grey for sub-headers
    textAlign: 'center',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#34495E',
    marginBottom: 15,
  },
  // Assignment Mode Selector Styles
  assignmentModeSection: {
    backgroundColor: '#ECF0F1', // Light grey background
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BDC3C7',
  },
  modeButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BDC3C7',
    alignItems: 'center',
    marginHorizontal: 5,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  modeButtonSelected: {
    borderColor: '#3498DB', // Blue for selected
    backgroundColor: '#EAF4FA', // Lighter blue background
  },
  modeButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#34495E',
  },
  modeButtonTextSelected: {
    color: '#3498DB',
  },
  modeButtonDescription: {
    fontSize: 11,
    color: '#7F8C8D',
    textAlign: 'center',
    marginTop: 3,
  },
  modeButtonDescriptionSelected: {
    color: '#3498DB',
  },

  // Class Management Section Styles
  classManagementSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  inputContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#34495E',
    marginBottom: 5,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#BDC3C7',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    color: '#2C3E50',
    backgroundColor: '#F9F9F9',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#BDC3C7',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#F9F9F9',
    justifyContent: 'center',
  },
  dropdownText: {
    fontSize: 16,
    color: '#2C3E50',
  },
  gradeDropdownContainer: {
    position: 'absolute',
    top: '100%', // Position below the dropdown button
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BDC3C7',
    borderRadius: 8,
    zIndex: 1000, // Ensure it's above other elements
    maxHeight: 150,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  gradeDropdownOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F1',
  },
  classDropdownContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BDC3C7',
    borderRadius: 8,
    zIndex: 1000,
    maxHeight: 200,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  classDropdownOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F1',
  },
  classGradeText: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 2,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34495E',
    marginBottom: 10,
    marginTop: 15,
  },
  templateContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  templateButton: {
    backgroundColor: '#D6EAF8', // Light blue
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A9CCE3',
    marginRight: 8,
    marginBottom: 8,
  },
  templateButtonText: {
    fontSize: 13,
    color: '#2874A6',
    fontWeight: '500',
  },
  addClassButton: {
    backgroundColor: '#2ECC71', // Green
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  addClassButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  // Upload Mode Selector Styles (reused from assignment mode)
  // formSection: {
  //   backgroundColor: '#FFFFFF',
  //   borderRadius: 10,
  //   padding: 20,
  //   marginBottom: 20,
  //   borderWidth: 1,
  //   borderColor: '#E0E0E0',
  //   shadowColor: '#000',
  //   shadowOffset: { width: 0, height: 2 },
  //   shadowOpacity: 0.1,
  //   shadowRadius: 4,
  //   elevation: 5,
  // },
  // Renamed singleEntrySection to formSection for reusability
  formSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },

  // Bulk Upload Specific Styles
  uploadInstructions: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#3498DB',
  },
  instructionText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  instructionItem: {
    fontSize: 13,
    color: '#666',
    marginLeft: 10,
    marginBottom: 3,
  },
  bulkUploadButton: {
    backgroundColor: '#3498DB', // Blue
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  bulkUploadButtonDisabled: {
    backgroundColor: '#AAB7B8', // Greyed out when disabled
  },
  bulkUploadButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadStatusContainer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#EAF4FA', // Light blue background for status
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A9CCE3',
    alignItems: 'center',
  },
  uploadStatusText: {
    fontSize: 14,
    color: '#2874A6',
    fontWeight: '500',
    textAlign: 'center',
  },

  // Error Display Styles
  errorContainer: {
    backgroundColor: '#FADBD8', // Light red background
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E74C3C', // Red border
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#C0392B', // Darker red
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#C0392B',
    lineHeight: 20,
  },

  // Learners List Styles
  learnersListSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  emptyListText: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    paddingVertical: 20,
  },
  learnerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F1',
  },
  learnerInfo: {
    flex: 1,
    marginRight: 10,
  },
  learnerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  learnerDetail: {
    fontSize: 13,
    color: '#7F8C8D',
    marginBottom: 2,
  },
  removeLearnerButton: {
    backgroundColor: '#E74C3C', // Red
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
  },
  removeLearnerButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  proceedButton: {
    backgroundColor: '#27AE60', // Darker green
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  proceedButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default UploadLearnersScreen;

# Admin Onboarding Navigation System

A comprehensive React Native navigation system for admin onboarding processes, built with NASA software development standards for reliability, maintainability, and user safety.

## 📋 Overview

This system provides a complete admin onboarding flow with three main screens:

1. **CreateGradesScreen** - Grade creation and management
2. **UploadLearnersScreen** - Single/bulk learner data upload with class management
3. **SendInvitesScreen** - SMS invitation distribution with provider selection

## 🏗️ Architecture

### Components Structure
```
src/screens/admin/onboarding/
├── AdminOnboardingNavigator.tsx    # Main Stack Navigator
├── CreateGradesScreen.tsx          # Grade creation interface
├── UploadLearnersScreen.tsx        # Learner upload interface
├── SendInvitesScreen.tsx           # SMS invitation interface
├── types.ts                        # TypeScript type definitions
├── utils.ts                        # Utility functions
├── constants.ts                    # Configuration constants
└── index.ts                        # Main export file
```

### Data Flow Diagram

```mermaid
sequenceDiagram
    participant Frontend
    participant Apollo Server
    participant LearnerService
    participant MongoDB
    
    Frontend->>Apollo Server: uploadLearners(file, gradeId)
    Apollo Server->>LearnerService: processLearnerUpload(file, gradeId)
    LearnerService->>LearnerService: Parse Excel (XLSX)
    LearnerService->>LearnerService: Validate & Transform
    LearnerService->>MongoDB: Bulk Write Operation
    MongoDB-->>LearnerService: Write Result
    LearnerService-->>Apollo Server: UploadResult
    Apollo Server-->>Frontend: UploadResult
```

## 🚀 Features

### CreateGradesScreen
- ✅ Template-based grade creation (K-12, Higher Ed, Professional)
- ✅ Custom grade creation with validation
- ✅ Real-time input validation
- ✅ Accessibility support (WCAG 2.1 AA)
- ✅ Responsive design
- ✅ Comprehensive error handling

### UploadLearnersScreen
The `UploadLearnersScreen` is designed to facilitate the **onboarding of new learners** within an administrative system. It offers two primary methods for adding learners: **single manual entry** and **bulk upload via Excel files**.

The screen allows administrators to **manage school classes**, including adding new classes and applying predefined templates. For learner assignment, it provides options to associate learners with either a **grade** or a specific **class**.

For bulk uploads, the component integrates with `react-native-document-picker` to select Excel files and uses **GraphQL mutations** (`UPLOAD_LEARNERS`) to send the data to a backend. It includes robust **client-side validation** for selected files and displays real-time **upload status and error messages**. Throughout the process, **logging** (`nasaLog`) is utilized for debugging and monitoring, adhering to specified software development standards.

**Key Features:**
- ✅ Single learner manual entry
- ✅ Bulk CSV/Excel file upload
- ✅ Data validation and preview
- ✅ Grade assignment integration
- ✅ Progress tracking for bulk operations
- ✅ Error reporting and retry mechanisms
- ✅ Class creation and management with templates
- ✅ Flexible assignment mode (by Grade or by Class)

### SendInvitesScreen
- ✅ Multiple SMS provider support (Twilio, AWS SNS, MessageBird, etc.)
- ✅ Customizable message templates
- ✅ Cost estimation and comparison
- ✅ Bulk invitation sending with progress tracking
- ✅ Delivery status monitoring
- ✅ Retry mechanism for failed deliveries

## 📱 SMS Providers Supported

| Provider | Cost/SMS | Reliability | Setup | Global Coverage |
|----------|----------|-------------|-------|-----------------|
| Twilio | $0.0075 | ⭐⭐⭐⭐⭐ | Easy | ✅ |
| AWS SNS | $0.00645 | ⭐⭐⭐⭐⭐ | Medium | ✅ |
| MessageBird | $0.0050 | ⭐⭐⭐⭐ | Easy | Europe/Asia/Americas |
| Vonage (Nexmo) | $0.0070 | ⭐⭐⭐⭐ | Easy | ✅ |
| Plivo | $0.0060 | ⭐⭐⭐⭐ | Easy | ✅ |
| TextMagic | $0.0080 | ⭐⭐⭐ | Easy | ✅ |

## 🛠️ Installation

### Prerequisites
- React Native >= 0.70.0
- React Navigation >= 6.0.0
- TypeScript >= 4.8.0
- react-native-document-picker for file selection

### Dependencies
```bash
npm install @react-navigation/native @react-navigation/stack
npm install react-native-screens react-native-safe-area-context
npm install react-native-gesture-handler react-native-reanimated
npm install react-native-document-picker
```

### iOS Setup
```bash
cd ios && pod install
```

## 📖 Usage

### Basic Implementation

```tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AdminOnboardingNavigator } from './src/screens/admin/onboarding';

export default function App() {
  return (
    <NavigationContainer>
      <AdminOnboardingNavigator
        onOnboardingComplete={() => console.log('Onboarding completed!')}
        onOnboardingCancel={() => console.log('Onboarding cancelled')}
      />
    </NavigationContainer>
  );
}
```

### Advanced Configuration

```tsx
import {
  AdminOnboardingNavigator,
  SMS_PROVIDERS,
  MESSAGE_TEMPLATES,
  ValidationUtils,
} from './src/screens/admin/onboarding';

// Custom SMS provider configuration
const customProvider = {
  id: 'custom',
  name: 'Custom Provider',
  description: 'Your custom SMS provider',
  costPerSMS: 0.005,
  maxMessageLength: 1600,
  // ... other configuration
};

// Custom message template
const customTemplate = {
  id: 'custom-welcome',
  name: 'Custom Welcome',
  content: 'Welcome {FIRST_NAME} to our platform!',
  category: 'welcome',
  // ... other configuration
};

function CustomOnboarding() {
  const handleGradeValidation = (gradeName: string) => {
    return ValidationUtils.validateGradeName(gradeName, existingGrades);
  };

  return (
    <AdminOnboardingNavigator
      initialRouteName="CreateGrades"
      onOnboardingComplete={handleComplete}
      onOnboardingCancel={handleCancel}
    />
  );
}
```

## 🎨 Customization

### Theme Configuration

```tsx
import { THEMES, COLORS } from './src/screens/admin/onboarding';

// Use predefined themes
const lightTheme = THEMES.LIGHT;
const darkTheme = THEMES.DARK;

// Or create custom theme
const customTheme = {
  mode: 'light',
  primaryColor: '#FF6B35',
  secondaryColor: '#4ECDC4',
  backgroundColor: '#FFFFFF',
  textColor: '#2C3E50',
  // ... other colors
};
```

### Message Templates

```tsx
import { MessageUtils, MESSAGE_PLACEHOLDERS } from './src/screens/admin/onboarding';

const customMessage = MessageUtils.processTemplate(
  'Hello {FIRST_NAME}, welcome to {SCHOOL_NAME}!',
  {
    FIRST_NAME: 'John',
    SCHOOL_NAME: 'ABC School'
  }
);
// Result: "Hello John, welcome to ABC School!"
```

## 🔧 Utility Functions

### Validation
```tsx
import { ValidationUtils } from './src/screens/admin/onboarding';

// Email validation
const isValid = ValidationUtils.isValidEmail('user@example.com');

// Phone validation
const isValidPhone = ValidationUtils.isValidPhoneNumber('+1234567890');

// Learner validation
const errors = ValidationUtils.validateLearner(learnerData, existingLearners);
```

### Formatting
```tsx
import { FormatUtils } from './src/screens/admin/onboarding';

// Format phone number
const formatted = FormatUtils.formatPhoneNumber('+1234567890');
// Result: "+1 (234) 567-8900"

// Format currency
const cost = FormatUtils.formatCurrency(0.0075);
// Result: "$0.0075"

// Format name
const name = FormatUtils.formatName('john doe');
// Result: "John Doe"
```

### Data Processing
```tsx
import { DataUtils } from './src/screens/admin/onboarding';

// Generate unique ID
const id = DataUtils.generateId('learner');
// Result: "learner_1640995200000_abc123"

// Sort grades
const sortedGrades = DataUtils.sortGradesByOrder(grades);

// Group learners by grade
const grouped = DataUtils.groupLearnersByGrade(learners, grades);
```

## 📊 CSV Upload Format

### Required Headers
- `firstname` - Student's first name
- `lastname` - Student's last name  
- `email` - Student's email address

### Optional Headers
- `phone` - Phone number for SMS invitations
- `grade` - Grade name (must match existing grades)
- `studentid` - Unique student identifier
- `notes` - Additional notes

### Example CSV
```csv
firstname,lastname,email,phone,grade,studentid,notes
John,Doe,john.doe@school.com,+1234567890,Grade 5,STU001,New student
Jane,Smith,jane.smith@school.com,+1234567891,Grade 6,STU002,Transfer student
```

## 🔒 Security Considerations

### Data Validation
- All user inputs are validated client-side and should be re-validated server-side
- Email addresses are normalized to lowercase
- Phone numbers are validated against international formats
- File uploads are limited in size and type

### SMS Security
- API keys should be stored securely (never in client code)
- Rate limiting is implemented to prevent abuse
- Message content is validated for length and character encoding

### Privacy
- Personal data is handled according to GDPR/CCPA requirements
- User consent should be obtained before sending SMS messages
- Data retention policies should be implemented

## 🧪 Testing

### Unit Tests
```bash
# Run all tests
npm test

# Run specific test suite
npm test -- --testPathPattern=validation
npm test -- --testPathPattern=formatting
npm test -- --testPathPattern=csv-processing
```

### Integration Tests
```bash
# Test navigation flow
npm run test:integration

# Test SMS provider integration
npm run test:sms

# Test file upload functionality
npm run test:upload
```

## 🐛 Troubleshooting

### Common Issues

#### Navigation Issues
```tsx
// Ensure proper navigation container setup
import { NavigationContainer } from '@react-navigation/native';

// Wrap your app with NavigationContainer
<NavigationContainer>
  <AdminOnboardingNavigator />
</NavigationContainer>
```

#### SMS Provider Errors
```tsx
// Check provider configuration
const provider = SMS_PROVIDERS.find(p => p.id === 'twilio');
console.log('Provider config:', provider.apiConfig);

// Validate API credentials
if (!apiKey || !apiSecret) {
  throw new Error('SMS provider credentials missing');
}
```

#### File Upload Issues
```tsx
// Check file size and type
if (file.size > FILE_UPLOAD.MAX_FILE_SIZE) {
  throw new Error('File too large');
}

if (!FILE_UPLOAD.SUPPORTED_TYPES.includes(fileExtension)) {
  throw new Error('File type not supported');
}
```

### Debug Mode
```tsx
// Enable debug logging
const DEBUG = __DEV__;

if (DEBUG) {
  console.log('Navigation state:', navigationState);
  console.log('Validation errors:', validationErrors);
  console.log('SMS sending progress:', progress);
}
```

## 📈 Performance Optimization

### Large Data Sets
```tsx
import { PerformanceUtils } from './src/screens/admin/onboarding';

// Chunk large arrays for processing
const chunks = PerformanceUtils.chunkArray(largeDataSet, 100);

// Debounce search input
const debouncedSearch = PerformanceUtils.debounce(searchFunction, 300);

// Throttle scroll events
const throttledScroll = PerformanceUtils.throttle(scrollHandler, 100);
```

### Memory Management
- Use FlatList for large lists instead of ScrollView
- Implement proper cleanup in useEffect hooks
- Avoid creating objects in render methods
- Use React.memo for expensive components

## 🌐 Accessibility

### Screen Reader Support
- All interactive elements have proper accessibility labels
- Screen reader announcements for important state changes
- Proper heading hierarchy for navigation

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Proper tab order and focus management
- Keyboard shortcuts for common actions

### Visual Accessibility
- High contrast mode support
- Scalable font sizes
- Color-blind friendly color palette
- Minimum touch target sizes (44x44 points)

## 🔄 Migration Guide

### From Version 0.x to 1.0
1. Update import statements to use new index file
2. Replace deprecated validation functions
3. Update SMS provider configurations
4. Migrate custom themes to new format

### Breaking Changes
- `validateEmail` → `ValidationUtils.isValidEmail`
- `formatPhone` → `FormatUtils.formatPhoneNumber`
- SMS provider configuration structure changed

## 📝 Contributing

### Development Setup
```bash
git clone <repository-url>
cd admin-onboarding-system
npm install
```

### Code Standards
- Follow NASA software development standards
- Use TypeScript for all new code
- Write comprehensive JSDoc comments
- Include unit tests for all utilities
- Follow accessibility guidelines (WCAG 2.1 AA)

### Pull Request Process
1. Create feature branch from main
2. Write tests for new functionality
3. Update documentation
4. Ensure all tests pass
5. Submit pull request with detailed description

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

### Documentation
- [Quick Start Guide](https://docs.yourschool.com/onboarding/quick-start)
- [API Reference](https://docs.yourschool.com/onboarding/api)
- [Examples](https://docs.yourschool.com/onboarding/examples)

### Community
- [GitHub Issues](https://github.com/yourorg/admin-onboarding/issues)
- [Discord Community](https://discord.gg/yourschool)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/admin-onboarding)

### Professional Support
- Email: support@yourschool.com
- Phone: +1 (555) 123-4567
- Business Hours: Monday-Friday, 9 AM - 5 PM EST

## 🎯 Roadmap

### Version 1.1 (Q2 2024)
- [ ] WhatsApp integration
- [ ] Email invitation support
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

### Version 1.2 (Q3 2024)
- [ ] Offline mode support
- [ ] Push notification integration
- [ ] Advanced user roles and permissions
- [ ] Custom branding options

### Version 2.0 (Q4 2024)
- [ ] Complete redesign with new UI framework
- [ ] AI-powered learner matching
- [ ] Advanced reporting and insights
- [ ] Integration with popular LMS platforms

## 📊 Changelog

### Version 1.0.0 (Current)
- ✅ Initial release with core functionality
- ✅ Three-screen onboarding flow
- ✅ Multiple SMS provider support
- ✅ Bulk upload capabilities
- ✅ Comprehensive validation system
- ✅ Accessibility compliance
- ✅ TypeScript support
- ✅ NASA standards compliance
- ✅ Class management and template system
- ✅ GraphQL integration for data operations
- ✅ Enhanced logging and monitoring

---

**Built with ❤️ by the Admin Onboarding Team**

*Following NASA software development standards for mission-critical reliability*
# Screens Directory

This directory contains all screen components organized by user role and functionality. Each screen follows our established patterns for navigation, authentication, accessibility, and performance.

## Directory Structure

```
screens/
├── admin/                   # Administrative interface
│   ├── AdminDashboardScreen.tsx
│   ├── UserManagementScreen.tsx
│   ├── ReportsScreen.tsx
│   └── onboarding/          # Admin onboarding flow
│       ├── SchoolProfileScreen.tsx
│       ├── CreateGradesScreen.tsx
│       ├── UploadLearnersScreen.tsx
│       ├── SendInvitesScreen.tsx
│       └── DashboardTourScreen.tsx
│
├── parent/                  # Parent-specific features
│   ├── ParentDashboardScreen.tsx
│   ├── ChildProfileScreen.tsx
│   └── CommunicationScreen.tsx
│
├── guest/                   # Public-facing screens
│   ├── GuestHomeScreen.tsx
│   ├── ContactScreen.tsx
│   ├── PublicEventsScreen.tsx
│   └── SchoolInfoScreen.tsx
│
├── shared/                  # Common components across roles
│   ├── HomeScreen.tsx
│   ├── ProfileScreen.tsx
│   └── SettingsScreen.tsx
│
├── auth/                    # Authentication flows
│   ├── LoginScreen.tsx
│   └── CompleteProfileScreen.tsx
│
└── SplashScreen.tsx         # Initial loading screen
```

## Development Standards

### Naming Conventions
- **Files**: `PascalCase` with descriptive names (e.g., `UserManagementScreen.tsx`)
- **Components**: Match file names (e.g., `function UserManagementScreen()`)
- **Props**: `camelCase` with TypeScript interfaces

### Accessibility Requirements
- WCAG 2.1 AA compliance
- Screen reader support (VoiceOver/TalkBack)
- Dynamic text scaling
- High contrast mode support
- Keyboard navigation

### Performance Standards
- Loading states for all async operations
- Image optimization (WebP format)
- Lazy loading for complex screens
- Memoization for expensive components
- < 100ms interaction response time

### Error Handling
- Graceful error states
- User-friendly messages
- NASA-standard logging
- Automatic error reporting
- Fallback UI components

## Testing Requirements

| Test Type | Coverage Target | Tools |
|-----------|----------------|-------|
| Unit Tests | 85%+ | Jest, React Testing Library |
| Integration | Critical paths | Detox, Cypress |
| Accessibility | 100% | Axe, Lighthouse |
| Performance | < 2s load time | React Profiler, Chrome DevTools |

## Best Practices

### 1. Component Structure
```tsx
function ExampleScreen() {
  // State management at top
  const [data, setData] = useState(null);
  
  // Data fetching in useEffect
  useEffect(() => {
    fetchData().then(setData);
  }, []);
  
  // Event handlers
  const handlePress = () => { ... };
  
  // Render UI
  return (
    <SafeAreaView>
      {/* Conditional rendering */}
      {data ? (
        <Content data={data} />
      ) : (
        <LoadingIndicator />
      )}
    </SafeAreaView>
  );
}
```

### 2. Props Management
```tsx
interface ProfileScreenProps {
  user: User;
  onSave: (data: UserProfile) => void;
  editable?: boolean;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  onSave,
  editable = true
}) => { ... };
```

### 3. Performance Optimization
```tsx
// Memoize expensive components
const ExpensiveComponent = React.memo(() => { ... });

// Optimize functions
const handleSubmit = useCallback((data) => {
  submitData(data);
}, [submitData]);
```

## Theming System

All screens implement theme support through the ThemeContext:

```tsx
import { useTheme } from '../../theme';

function ThemedScreen() {
  const { colors, typography } = useTheme();
  
  return (
    <View style={{ backgroundColor: colors.background }}>
      <Text style={{ color: colors.text, ...typography.heading }}>
        Themed Content
      </Text>
    </View>
  );
}
```

## Analytics Integration

Screens implement NASA-standard analytics tracking:

```tsx
import { nasaLog } from '../../auth/nasaLogger';

function TrackedScreen() {
  useEffect(() => {
    nasaLog('SCREEN_VIEW', 'AdminDashboardScreen', {
      loadTime: performance.now()
    });
  }, []);
  
  const handleAction = () => {
    nasaLog('USER_ACTION', 'ButtonPressed', {
      buttonId: 'primary-cta'
    });
  };
}
```

## Navigation Flow

The application follows a role-based navigation pattern:

```mermaid
graph TD
    A[App Start] --> B[AppNavigator]
    B --> C{Auth State}
    C -->|Loading| D[SplashScreen]
    C -->|Unauthenticated| E[AuthNavigator]
    C -->|Authenticated| F[MainNavigator]
    
    E --> G[LoginScreen]
    G --> H[CompleteProfileScreen]
    H --> F
    
    F --> I{Role Evaluation}
    I -->|Admin Priority| J[AdminNavigator]
    I -->|Parent Priority| K[ParentNavigator]
    I -->|Guest Priority| L[GuestNavigator]
    
    J --> M[AdminOnboardingNavigator]
    M --> N[SchoolProfileScreen]
    N --> O[CreateGradesScreen]
    O --> P[UploadLearnersScreen]
    P --> Q[SendInvitesScreen]
    Q --> R[DashboardTourScreen]
    R --> S{Finish Tour}
    S -->|Navigate| T[AdminDashboard]
    
    subgraph AdminDashboard
        T --> U[MessagesTab]
        T --> V[NewslettersTab]
        T --> W[ResourcesTab]
        T --> X[TeachersTab]
        T --> Y[LearnersTab]
        T --> Z[InvitationsTab]
    end
    
    J --> AA[Role Switch Context]
    K --> AA
    L --> AA
    AA --> AB[RoleSwitchButton]
    AB --> AC{Valid Role?}
    AC -->|Yes| AD[Switch Navigator]
    AC -->|No| AE[Show Error]
```

## Screen Categories

### Admin Screens
Administrative interface components for school management, user administration, and system configuration.

**Key Features:**
- Role-based access control
- Multi-step onboarding flow
- Dashboard with action cards
- User management capabilities
- Analytics and reporting

### Parent Screens
Parent-focused features for child monitoring, communication, and school engagement.

**Key Features:**
- Child profile management
- Communication with school staff
- Event and announcement viewing
- Progress tracking

### Guest Screens
Public-facing screens accessible without authentication.

**Key Features:**
- School information display
- Contact forms
- Public events calendar
- General information access

### Shared Screens
Common functionality used across all user roles.

**Key Features:**
- Profile management
- Settings configuration
- Universal navigation components

### Auth Screens
Authentication and user setup flows.

**Key Features:**
- Login/logout functionality
- Profile completion
- Role assignment
- Session management

## Example Implementation

Here's an example of a properly structured screen component:

```tsx
import React from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { colors } from '../theme/colors';

export default function HomeScreen() {
  const { setAccessToken } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => setAccessToken(null),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>Welcome to the Home Screen!</Text>
      <Button title="Logout" onPress={handleLogout} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  welcomeText: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 20,
    fontWeight: '600',
  },
});
```

## Contributing

When adding new screens:

1. Follow the established directory structure
2. Implement proper TypeScript interfaces
3. Add comprehensive error handling
4. Include accessibility features
5. Write unit tests with >85% coverage
6. Document any new patterns or components
7. Ensure NASA-standard logging integration

## Dependencies

Common dependencies used across screens:

- `@react-navigation/native` - Navigation framework
- `react-native-vector-icons` - Icon library
- `react-native-safe-area-context` - Safe area handling
- Custom theme system (`../../theme`)
- Authentication context (`../../auth/AuthContext`)
- NASA logging system (`../../auth/nasaLogger`)

## Version Control

All screens follow semantic versioning and include:
- Component documentation headers
- Author attribution
- Version tracking
- Change log maintenance
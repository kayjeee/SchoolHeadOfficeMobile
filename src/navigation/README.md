# Navigation Architecture

This directory contains all React Navigation components and configuration, designed for scalability, type-safety, and role-based access control, adhering to NASA-level software standards.

## Overview

The navigation system implements a priority-based role routing pattern with runtime switching capability, built on a "conditional rendering" foundation managed by the root `AppNavigator`. The flow is determined by state from `AuthContext` with advanced role handling and seamless user experience transitions.

### Core Navigation Components

1. **`AppNavigator.tsx`**: The single entry point within the `NavigationContainer`. It acts as a switch, deciding which primary flow to render:
   - **Loading State**: Renders `SplashScreen` while `AuthContext` is initializing
   - **Unauthenticated**: Renders `AuthNavigator` if no user is logged in
   - **Authenticated**: Renders `MainNavigator` if a user is logged in

2. **`AuthNavigator.tsx`**: A `StackNavigator` that handles all screens related to authentication:
   - `LoginScreen` - Primary authentication interface
   - `CompleteProfileScreen` - For users without complete profile information

3. **`MainNavigator.tsx`**: The core of our advanced role-based logic. Once authenticated, this component:
   - **Priority Routing**: Evaluates roles in strict order (Admin > Parent > Guest)
   - **Runtime Role Switching**: Allows users to change roles with validation
   - **Context API**: Provides `useRoleSwitch` hook to child components
   - **Dynamic Navigation**: Inspects `user.roles` array and renders appropriate navigator
   - **Fallback Systems**: Comprehensive error handling and logging

4. **Role-Specific Navigators** (`AdminNavigator.tsx`, `ParentNavigator.tsx`, `GuestNavigator.tsx`):
   - Self-contained `TabNavigator` or `StackNavigator` components
   - Define specific user experiences for each role
   - Can contain embedded `RoleSwitchButton` components
   - Modular design for independent development and maintenance

## Key Principles

- **Priority-Based Routing**: Strict role evaluation order (Admin > Parent > Guest)
- **Runtime Role Switching**: Users can change roles via context API without re-authentication
- **Separation of Concerns**: Each navigator has a single, clear responsibility
- **Type Safety**: All navigators use TypeScript definitions from `src/types/Navigation.ts`
- **Extensive Logging**: NASA-style logging with `[Navigation]` prefix for debugging
- **Centralized State Management**: Driven by `AuthContext` with role extensions
- **Theme Integration**: Direct theme access without prop drilling
- **Error Resilience**: Multiple fallback layers and validation checks

## Advanced Role Switching Implementation

### MainNavigator Features

The `MainNavigator` implements sophisticated role management with the following capabilities:

```tsx
// Priority configuration - evaluated in this exact order
const ROLE_PRIORITY: UserRole[] = ['admin', 'parent', 'guest'];

// Context API for role switching throughout the app
const RoleSwitchContext = createContext<RoleSwitchContextType>({
  currentRole: null,
  availableRoles: [],
  switchRole: () => {},
  isLoading: false
});

export const useRoleSwitch = () => useContext(RoleSwitchContext);

// Advanced switching handler with comprehensive validation
const handleRoleSwitch = (newRole: UserRole) => {
  if (!user.roles.includes(newRole)) {
    console.warn(`[Navigation] Invalid role switch attempt: ${newRole}`);
    return;
  }
  
  console.log(`[Navigation] User ${user.id} switching from ${currentRole} to ${newRole}`);
  setForcedMode(newRole);
  
  // Optional: Analytics tracking
  trackRoleSwitch(user.id, currentRole, newRole);
};
```

### Using RoleSwitchButton in Screens

```tsx
// In AdminDashboardScreen.tsx
import { useRoleSwitch } from '../navigation/MainNavigator';
import RoleSwitchButton from '../components/RoleSwitchButton';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { currentRole, availableRoles, switchRole } = useRoleSwitch();

  return (
    <View style={styles.container}>
      <Text>Welcome to Admin Dashboard</Text>
      
      <RoleSwitchButton 
        currentMode={currentRole}
        availableRoles={availableRoles}
        onSwitch={switchRole}
        style={styles.roleSwitcher}
      />
      
      {/* Admin-specific content */}
    </View>
  );
};
```

### RoleSwitchButton Component Implementation

```tsx
// components/RoleSwitchButton.tsx
interface RoleSwitchButtonProps {
  currentMode: UserRole;
  availableRoles: UserRole[];
  onSwitch: (role: UserRole) => void;
  disabled?: boolean;
  style?: ViewStyle;
}

const RoleSwitchButton: React.FC<RoleSwitchButtonProps> = ({ 
  currentMode, 
  availableRoles, 
  onSwitch,
  disabled = false,
  style 
}) => {
  const otherRoles = availableRoles.filter(role => role !== currentMode);
  
  if (otherRoles.length === 0) return null;
  
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>Switch Role:</Text>
      {otherRoles.map(role => (
        <TouchableOpacity
          key={role}
          style={[styles.button, disabled && styles.disabled]}
          onPress={() => !disabled && onSwitch(role)}
          disabled={disabled}
        >
          <Text style={styles.buttonText}>
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
```

## Comprehensive Error Handling Hierarchy

The navigation system implements a robust error handling system with multiple fallback layers:

1. **Role Validation**: Check if user has target role before switching
2. **Priority Fallback**: Fall back to highest priority role if forced role becomes invalid
3. **Natural Role Fallback**: Default to user's natural highest priority role
4. **Guest Fallback**: Default to guest navigator when no valid roles exist
5. **Splash Fallback**: Return to splash screen for critical errors
6. **Console Logging**: Comprehensive warnings with `[Navigation]` prefix

```tsx
// Error handling implementation
const determineActiveRole = (): UserRole => {
  try {
    // Check forced mode first
    if (forcedMode && user.roles.includes(forcedMode)) {
      return forcedMode;
    }
    
    // Clear invalid forced mode
    if (forcedMode && !user.roles.includes(forcedMode)) {
      console.warn(`[Navigation] Clearing invalid forced mode: ${forcedMode}`);
      setForcedMode(null);
    }
    
    // Find highest priority role
    for (const role of ROLE_PRIORITY) {
      if (user.roles.includes(role)) {
        return role;
      }
    }
    
    // Ultimate fallback
    console.warn(`[Navigation] No valid roles found, defaulting to guest`);
    return 'guest';
    
  } catch (error) {
    console.error(`[Navigation] Critical error in role determination:`, error);
    return 'guest';
  }
};
```

## Project Structure

```
schoolheadofficemobile/
├── auth/
│   ├── auth0Config.ts       # Auth0 configuration
│   ├── authGraphQL.ts       # GraphQL operations
│   ├── authService.ts       # Business logic & API
│   ├── AuthContext.tsx      # Auth state provider
│   ├── nasaLogger.ts        # NASA-style logging
│   └── README.md            
│
├── src/
│   ├── components/
│   │   ├── AuthButton.tsx
│   │   ├── RoleSwitchButton.tsx   # Role switching UI component
│   │   ├── ErrorBoundary.tsx      # Navigation error handling
│   │   └── LoadingSpinner.tsx     # Loading states
│   │
│   ├── navigation/
│   │   ├── AppNavigator.tsx       # Root navigator (entry point)
│   │   ├── AuthNavigator.tsx      # Authentication stack
│   │   ├── MainNavigator.tsx      # Role router with switching logic
│   │   ├── AdminNavigator.tsx     # Admin tab navigator
│   │   ├── ParentNavigator.tsx    # Parent tab navigator
│   │   ├── GuestNavigator.tsx     # Guest tab navigator
│   │   ├── index.ts               # Navigation exports
│   │   └── README.md              # This documentation
│   │
│   ├── screens/
│   │   ├── admin/
│   │   │   ├── AdminDashboardScreen.tsx  # Main admin interface
│   │   │   ├── UserManagementScreen.tsx  # User administration
│   │   │   └── ReportsScreen.tsx         # System reports
│   │   ├── parent/
│   │   │   ├── ParentDashboardScreen.tsx # Parent main interface
│   │   │   ├── ChildProfileScreen.tsx    # Child management
│   │   │   └── CommunicationScreen.tsx   # School communications
│   │   ├── guest/
│   │   │   ├── GuestHomeScreen.tsx       # Public landing
│   │   │   ├── ContactScreen.tsx         # Contact information
│   │   │   ├── PublicEventsScreen.tsx    # Public events
│   │   │   └── SchoolInfoScreen.tsx      # School information
│   │   ├── shared/
│   │   │   ├── HomeScreen.tsx            # Common home screen
│   │   │   ├── ProfileScreen.tsx         # User profile
│   │   │   └── SettingsScreen.tsx        # App settings
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx           # Authentication
│   │   │   └── CompleteProfileScreen.tsx # Profile completion
│   │   └── SplashScreen.tsx              # Loading screen
│   │
│   ├── theme/
│   │   ├── colors.ts            # Color definitions
│   │   ├── typography.ts        # Font and text styles
│   │   └── index.ts             # Theme exports
│   │
│   └── types/
│       ├── Navigation.ts        # Navigation type definitions
│       ├── User.ts             # User and role definitions
│       ├── Auth.ts             # Authentication types
│       └── Common.ts           # Shared type definitions
```

## Navigation Flow Diagrams

### 1. App Launch Flow
```
App Start → AppNavigator → Check Auth State
                        ↓
                   [AuthContext Loading]
                        ↓
                   SplashScreen
```

### 2. Authentication Flow
```
Unauthenticated → AuthNavigator → LoginScreen
                                    ↓
                              [Auth Success]
                                    ↓
                           CompleteProfileScreen (if needed)
                                    ↓
                              [Profile Complete]
                                    ↓
                               MainNavigator
```

### 3. Main Navigation Flow
```
Authenticated → MainNavigator → Determine Active Role → Role-Specific Navigator
                             ↓                       ↓
                    [Priority Evaluation]    → Admin: AdminNavigator
                             ↓                → Parent: ParentNavigator  
                    [Role Available Check]   → Guest: GuestNavigator
                             ↓
                    [Fallback if needed]
```

### 4. Role Switching Flow
```
User Action → RoleSwitchButton → Validate Role → Update Context → Re-render Navigator
                               ↓                              ↓
                        [Role Check Failed]              [Success]
                               ↓                              ↓
                        Show Error Message           Update Current Role
                                                           ↓
                                                    Navigate to New Role
```
                       

## API Reference

### useRoleSwitch Hook

```tsx
const { 
  currentRole,     // Currently active role
  availableRoles,  // All roles user has access to
  switchRole,      // Function to switch roles
  isLoading,       // Loading state during switch
  canSwitch        // Boolean indicating if switching is allowed
} = useRoleSwitch();
```

### useAuth Hook (from AuthContext)

```tsx
const {
  user,           // Current user object with roles
  isLoading,      // Authentication loading state
  isAuthenticated, // Boolean authentication status
  login,          // Login function
  logout,         // Logout function
  error           // Authentication error state
} = useAuth();
```

### RoleSwitchButton Props

```tsx
interface RoleSwitchButtonProps {
  currentMode: UserRole;
  availableRoles: UserRole[];
  onSwitch: (role: UserRole) => void;
  disabled?: boolean;
  style?: ViewStyle;
  showLabels?: boolean;
  variant?: 'default' | 'compact' | 'dropdown';
}
```

## Type Definitions

### Core Types

```tsx
// User roles with strict typing
type UserRole = 'admin' | 'parent' | 'guest';

// User object structure
interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
  profile?: UserProfile;
  preferences?: UserPreferences;
}

// Role switching context
interface RoleSwitchContextType {
  currentRole: UserRole | null;
  availableRoles: UserRole[];
  switchRole: (role: UserRole) => void;
  isLoading: boolean;
  canSwitch: boolean;
}
```

### Navigation Types

```tsx
// Root navigation stack
type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Splash: undefined;
};

// Authentication stack
type AuthStackParamList = {
  Login: undefined;
  CompleteProfile: { userId: string };
};

// Role-specific param lists
type AdminTabParamList = {
  AdminDashboard: undefined;
  UserManagement: undefined;
  Reports: { reportType?: string };
  Settings: undefined;
};

type ParentTabParamList = {
  ParentDashboard: undefined;
  ChildProfile: { childId: string };
  Communication: undefined;
  Events: undefined;
};

type GuestTabParamList = {
  GuestHome: undefined;
  Contact: undefined;
  PublicEvents: undefined;
  SchoolInfo: undefined;
};
```

## Configuration

### Role Priority Configuration

The system evaluates roles in this strict priority order:

1. **Admin** (`admin`)
   - Highest priority, full system access
   - Can manage users, view reports, configure system
   - Access to all administrative functions

2. **Parent** (`parent`)
   - Medium priority, child-related access
   - Can view child information, communicate with school
   - Access to parent-specific features

3. **Guest** (`guest`)
   - Lowest priority, public information only
   - Can view school information, contact details
   - Limited to public-facing features

### Theme Integration

```tsx
// Direct theme access in navigators
import { useTheme } from '../theme';

const AdminNavigator = () => {
  const theme = useTheme();
  const { colors, typography } = theme;
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerStyle: {
          backgroundColor: colors.surface,
        },
      }}
    >
      {/* Tab screens */}
    </Tab.Navigator>
  );
};
```

### Environment Configuration

```tsx
// Navigation configuration based on environment
const NavigationConfig = {
  development: {
    enableDebugLogging: true,
    showRoleIndicator: true,
    allowRoleForcing: true,
  },
  production: {
    enableDebugLogging: false,
    showRoleIndicator: false,
    allowRoleForcing: false,
  }
};
```

## Best Practices

### 1. Role Validation
Always validate roles before performing switches:

```tsx
const handleRoleSwitch = (newRole: UserRole) => {
  // Validate role exists in user's available roles
  if (!user.roles.includes(newRole)) {
    console.warn(`[Navigation] Invalid role switch attempt: ${newRole}`);
    showErrorMessage('You do not have permission to switch to this role');
    return;
  }
  
  // Additional business logic validation
  if (newRole === 'admin' && !user.isAdminVerified) {
    console.warn(`[Navigation] Admin role requires verification`);
    showErrorMessage('Admin access requires additional verification');
    return;
  }
  
  setForcedMode(newRole);
};
```

### 2. Error Boundaries
Implement error boundaries around critical navigation components:

```tsx
// NavigationErrorBoundary.tsx
class NavigationErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    console.error('[Navigation] Critical navigation error:', error);
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorRecoveryScreen />;
    }
    return this.props.children;
  }
}

// Usage in App.tsx
<NavigationErrorBoundary>
  <NavigationContainer>
    <AppNavigator />
  </NavigationContainer>
</NavigationErrorBoundary>
```

### 3. Logging Standards
Maintain consistent logging format throughout the navigation system:

```tsx
// Standard logging patterns
console.log(`[Navigation] User ${user.id} authenticated with roles: ${user.roles.join(', ')}`);
console.log(`[Navigation] Role switch: ${currentRole} → ${newRole}`);
console.warn(`[Navigation] Fallback activated: ${reason}`);
console.error(`[Navigation] Critical error in ${component}:`, error);

// Structured logging for analytics
const logNavigationEvent = (event: string, data: any) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event: `[Navigation] ${event}`,
    userId: user?.id,
    currentRole,
    ...data
  };
  
  if (__DEV__) {
    console.log(logEntry);
  } else {
    // Send to analytics service
    analytics.track('navigation_event', logEntry);
  }
};
```

### 4. Performance Optimization

```tsx
// Memoize navigation components to prevent unnecessary re-renders
const AdminNavigator = React.memo(() => {
  // Navigator implementation
});

// Use React.lazy for code splitting large navigators
const ParentNavigator = React.lazy(() => import('./ParentNavigator'));

// Implement proper loading states
const NavigatorWrapper = ({ children, isLoading }) => {
  if (isLoading) {
    return <NavigationSkeleton />;
  }
  return children;
};
```

## Testing Strategy

### Unit Tests

```tsx
// Role switching logic tests
describe('MainNavigator Role Switching', () => {
  test('should switch to valid role', () => {
    const user = { roles: ['admin', 'parent'] };
    const result = validateRoleSwitch(user, 'parent');
    expect(result).toBe(true);
  });
  
  test('should reject invalid role switch', () => {
    const user = { roles: ['parent'] };
    const result = validateRoleSwitch(user, 'admin');
    expect(result).toBe(false);
  });
});

// Priority evaluation tests
describe('Role Priority System', () => {
  test('should select highest priority role', () => {
    const roles = ['guest', 'admin', 'parent'];
    const result = getHighestPriorityRole(roles);
    expect(result).toBe('admin');
  });
});
```

### Integration Tests

```tsx
// Full navigation flow tests
describe('Navigation Integration', () => {
  test('should complete authentication flow', async () => {
    const { getByText, waitFor } = render(<App />);
    
    // Start at login
    expect(getByText('Login')).toBeInTheDocument();
    
    // Simulate login
    fireEvent.press(getByText('Login'));
    
    // Should navigate to main app
    await waitFor(() => {
      expect(getByText('Dashboard')).toBeInTheDocument();
    });
  });
  
  test('should handle role switching', async () => {
    const { getByText, waitFor } = renderWithAuth(<MainNavigator />);
    
    // Should show admin view initially
    expect(getByText('Admin Dashboard')).toBeInTheDocument();
    
    // Switch to parent role
    fireEvent.press(getByText('Switch to Parent'));
    
    await waitFor(() => {
      expect(getByText('Parent Dashboard')).toBeInTheDocument();
    });
  });
});
```

### E2E Tests

```tsx
// End-to-end navigation tests
describe('E2E Navigation', () => {
  test('complete user journey', async () => {
    // Test full user flow from login to role switching
    await device.launchApp();
    await element(by.id('loginButton')).tap();
    await element(by.id('adminDashboard')).tap();
    await element(by.id('roleSwitchButton')).tap();
    await element(by.text('Parent')).tap();
    await expect(element(by.id('parentDashboard'))).toBeVisible();
  });
});
```

## Versioning & Compliance

### Standards Compliance
- **NASA-STD-8739.8**: Error handling and fault tolerance implementation
- **NASA-HDBK-8709.22**: Comprehensive logging and monitoring standards
- **ISO 25010**: Software quality characteristics and metrics
- **WCAG 2.1**: Accessibility guidelines compliance

### Version Control
- **Semantic Versioning**: All components strictly follow semver (MAJOR.MINOR.PATCH)
- **Change Tracking**: Git history with detailed commit messages
- **Release Notes**: Comprehensive documentation of changes
- **Migration Guides**: Clear upgrade paths between versions

### Quality Assurance
- **Code Coverage**: Minimum 90% test coverage for navigation logic
- **Performance Monitoring**: Navigation timing and render performance
- **Security Audits**: Regular security reviews of authentication flows
- **Accessibility Testing**: Screen reader compatibility and navigation

## Troubleshooting

### Common Issues

#### 1. Role Switching Not Working
**Symptoms**: Role switch button appears but doesn't change interface

**Debugging Steps**:
```tsx
// Check user roles
console.log('User roles:', user.roles);
console.log('Target role:', targetRole);
console.log('Role included:', user.roles.includes(targetRole));

// Verify context provider
const { currentRole, switchRole } = useRoleSwitch();
console.log('Current role from context:', currentRole);
console.log('Switch function available:', typeof switchRole === 'function');
```

**Solutions**:
- Verify user has target role in `user.roles` array
- Ensure `RoleSwitchContext.Provider` wraps the component tree
- Check console for validation warnings
- Verify `MainNavigator` is properly handling role changes

#### 2. Navigation Loops
**Symptoms**: App continuously navigates between screens

**Debugging Steps**:
```tsx
// Add navigation listeners
useEffect(() => {
  const unsubscribe = navigation.addListener('state', (e) => {
    console.log('[Navigation] State changed:', e.data.state);
  });
  return unsubscribe;
}, [navigation]);
```

**Solutions**:
- Check for circular navigation logic in `MainNavigator`
- Verify role priority configuration
- Ensure fallback mechanisms don't create loops
- Review conditional rendering logic

#### 3. Type Errors
**Symptoms**: TypeScript compilation errors in navigation

**Solutions**:
- Update `Navigation.ts` type definitions
- Ensure screen components match parameter lists
- Verify prop types in navigator configurations
- Check for missing type imports

#### 4. Authentication State Issues
**Symptoms**: Navigation doesn't respond to auth state changes

**Debugging Steps**:
```tsx
// Monitor auth state
useEffect(() => {
  console.log('[Auth] State changed:', {
    isAuthenticated,
    user: user?.id,
    isLoading
  });
}, [isAuthenticated, user, isLoading]);
```

**Solutions**:
- Verify `AuthContext` is properly providing state
- Check for async timing issues
- Ensure proper loading state handling
- Review authentication flow logic

### Debug Mode
Enable comprehensive debug logging:

```tsx
// In MainNavigator.tsx
const DEBUG_MODE = __DEV__ && true;

useEffect(() => {
  if (DEBUG_MODE) {
    console.log('[Navigation] Debug mode enabled');
    console.log('[Navigation] User:', user);
    console.log('[Navigation] Available roles:', user?.roles);
    console.log('[Navigation] Current role:', currentRole);
    console.log('[Navigation] Forced mode:', forcedMode);
  }
}, [user, currentRole, forcedMode]);
```

### Performance Debugging

```tsx
// Monitor navigation performance
import { InteractionManager } from 'react-native';

const trackNavigationPerformance = (screenName: string) => {
  const startTime = Date.now();
  
  InteractionManager.runAfterInteractions(() => {
    const endTime = Date.now();
    console.log(`[Navigation] ${screenName} render time: ${endTime - startTime}ms`);
  });
};
```

## Contributing

### Development Guidelines

1. **Follow Established Patterns**
   - Use existing component structures
   - Maintain consistent naming conventions
   - Follow TypeScript strict mode requirements

2. **Code Quality Standards**
   - Minimum 90% test coverage for new features
   - ESLint and Prettier formatting compliance
   - Comprehensive error handling

3. **Documentation Requirements**
   - Update type definitions for new screens
   - Add NASA-style logging for major functions
   - Update this README for new features
   - Include inline code comments for complex logic

4. **Testing Requirements**
   - Unit tests for all navigation logic
   - Integration tests for user flows
   - E2E tests for critical paths
   - Performance benchmarks for navigation timing

### Pull Request Checklist

- [ ] All tests pass (unit, integration, E2E)
- [ ] Code coverage meets minimum threshold
- [ ] TypeScript compilation successful
- [ ] ESLint/Prettier checks pass
- [ ] Documentation updated
- [ ] Navigation flows tested manually
- [ ] Performance impact assessed
- [ ] Accessibility guidelines followed

### Release Process

1. **Feature Development**
   - Create feature branch from `develop`
   - Implement changes with tests
   - Update documentation

2. **Code Review**
   - Peer review with navigation team
   - Security review for auth-related changes
   - Performance review for critical paths

3. **Release Preparation**
   - Update version numbers
   - Generate changelog
   - Create migration guide if needed

4. **Deployment**
   - Deploy to staging environment
   - Run full test suite
   - Deploy to production with monitoring

## License

This navigation system is part of the School Head Office Mobile application. All rights reserved.

---

**Maintained by**: Navigation Team  
**Last Updated**: [Current Date]  
**Version**: 2.1.0  
**Next Review**: [Review Date]
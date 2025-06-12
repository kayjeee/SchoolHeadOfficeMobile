# Navigation Architecture

This directory contains all React Navigation components and configuration, designed for scalability, type-safety, and role-based access control, adhering to NASA-level software standards.

## Overview

The navigation system is built on a "conditional rendering" pattern managed by the root `AppNavigator`. The flow is determined by the state provided by `AuthContext`.

1.  **`AppNavigator.tsx`**: The single entry point within the `NavigationContainer`. It acts as a switch, deciding which primary flow to render:
    *   **Loading State**: Renders `SplashScreen` while `AuthContext` is initializing.
    *   **Unauthenticated**: Renders `AuthNavigator` if no user is logged in.
    *   **Authenticated**: Renders `MainNavigator` if a user is logged in.

2.  **`AuthNavigator.tsx`**: A `StackNavigator` that handles all screens related to authentication, such as the `LoginScreen` and a future `CompleteProfileScreen`.

3.  **`MainNavigator.tsx`**: The core of our role-based logic. Once a user is authenticated, this component inspects the `user.roles` array from `AuthContext` and renders the appropriate navigator for that role (e.g., `AdminNavigator`, `ParentNavigator`).

4.  **Role-Specific Navigators (`AdminNavigator.tsx`, etc.)**: These are typically `TabNavigator` or `StackNavigator` components that define the specific user experience for a given role. They are self-contained modules.

## Key Principles

-   **Separation of Concerns**: Each navigator has a single, clear responsibility.
-   **Type Safety**: All navigators and screens use TypeScript definitions from `src/types/Navigation.ts` to ensure type-safe routing and parameter passing.
-   **Extensive Logging**: Every major navigation decision and state change is logged to the console with a `[Navigation]` prefix for easy debugging.
-   **Centralized State Management**: The entire navigation flow is driven by the `user` and `isLoading` state from `AuthContext`, creating a single source of truth.
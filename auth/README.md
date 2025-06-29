# Authentication Module (`auth/`)

This module encapsulates user authentication and session management logic for the **School Head Office CRM mobile application**. It leverages **Auth0** for identity management, synchronizes user profiles with a backend **GraphQL API**, and adheres to **NASA-style logging standards** for enhanced observability.

---

## 📚 Table of Contents
1. [Overview](#1-overview)
2. [Authentication Flow](#2-authentication-flow)
3. [Folder Structure](#3-folder-structure)
4. [Component Breakdown](#4-component-breakdown)
5. [Usage](#5-usage)
6. [NASA-Style Logging](#6-nasa-style-logging)
7. [Best Practices](#7-best-practices)

---

## 1. Overview

This module is responsible for:

- **User Authentication**: Using the Auth0 SDK to perform login/logout.
- **User Profile Sync**: Ensuring backend user data reflects Auth0 data.
- **Role Management**: Combining Auth0 RBAC roles with app-specific logic.
- **Apollo Client Integration**: Dynamically sets the authorization header.
- **Global State Management**: Provides session data via React Context.

---

## 2. Authentication Flow

A secure and consistent 10-step flow:

1. **Login via Auth0**  
2. **Fetch Auth0 profile**
3. **Retrieve Management API token**
4. **Fetch Auth0 RBAC roles**
5. **Check backend for existing user**
6. **Create user if not found**
7. **Determine app-level roles** (via school associations)
8. **Merge & update roles in backend**
9. **Set Apollo Auth header**
10. **Expose user via React Context**

---

## 3. Folder Structure

```
auth/
├── auth0Config.ts       # Auth0 configuration parameters.
├── authGraphQL.ts       # GraphQL operations related to auth.
├── authService.ts       # Main business logic & API calls.
├── AuthContext.tsx      # Context provider for auth state.
├── nasaLogger.ts        # NASA-style logging utility.
└── README.md            # This documentation file.
```

---

## 4. Component Breakdown

### `nasaLogger.ts`
- Outputs consistent, structured logs.
- Format includes: `[SEVERITY] [TIMESTAMP] [MODULE] :: [MESSAGE] [CONTEXT]`

### `auth0Config.ts`
- Centralized Auth0 config (domain, clientId, etc.)
- Notes on securing secrets outside codebase.

### `authGraphQL.ts`
- GraphQL queries/mutations: `GET_USER_BY_AUTH0_ID`, `CREATE_USER`, `UPDATE_USER_ROLES`, etc.

### `authService.ts`
- Core logic: Management token, role fetch, profile sync.
- Functions are modular, testable, and use injected dependencies.

### `AuthContext.tsx`
- React context to share session across app.
- `useAuth` hook + `AuthProvider`.
- Calls into `authService.ts` to handle session logic.

---

## 5. Usage

### Setting up the Provider

```tsx
// App.tsx
import React from 'react';
import { ApolloProvider } from '@apollo/client';
import { AuthProvider } from './auth/AuthContext';
import { ThemeProvider } from './src/theme/ThemeContext'; // <-- Import ThemeProvider
import apolloClient from './apollo/client';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <ThemeProvider> {/* Ensure ThemeProvider comes after AuthProvider */}
          <AppNavigator />
        </ThemeProvider>
      </AuthProvider>
    </ApolloProvider>
  );
}

```

### Consuming the Context

```tsx
import { useAuth } from '../../auth/AuthContext';

const Dashboard = () => {
  const { user, isLoading, logout, auth0, establishSession } = useAuth();
  // ...
};
```

---

## 6. NASA-Style Logging

Logs are formatted as:

```
[SEVERITY] [TIMESTAMP] [MODULE] :: [MESSAGE] [CONTEXT]
```

**Example:**
```json
{
  "severity": "INFO",
  "timestamp": "2025-06-21T12:34:56Z",
  "module": "AUTH_FLOW",
  "message": "Login successful",
  "context": {
    "auth0_id": "auth0|123..."
  }
}
```

---

## 7. Best Practices

- Separation of concerns: API calls, business logic, and UI isolated.
- Modular & reusable: Hooks, contexts, and services decoupled.
- Secure config handling (client secrets excluded).
- Logging for all major flows: login, error, session state.
- Testable & scalable structure.

---

> ✅ This module is designed for production readiness, security compliance, and extensibility within enterprise-grade apps.
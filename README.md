# School Head Office Mobile Application

**Version:** 2.0.0  
**Author:** Kagiso  
**Last Updated:** 2025-06-13  
**Compliance:** NASA Software Documentation Standard (NASA-STD-2100-91)

---

## Table of Contents

1. [Overview](#overview)  
2. [Scope and Purpose](#scope-and-purpose)  
3. [Architecture](#architecture)  
4. [Installation & Setup](#installation--setup)  
5. [Project Structure](#project-structure)  
6. [Key Features](#key-features)  
7. [Component & Service Documentation](#component--service-documentation)  
8. [Navigation System](#navigation-system)  
9. [Type Definitions](#type-definitions)  
10. [Usage Examples](#usage-examples)  
11. [Development Guidelines](#development-guidelines)  
12. [Testing](#testing)  
13. [Deployment](#deployment)  
14. [Contributing](#contributing)  
15. [License](#license)  
16. [Authentication Flow](#authentication-flow)

---

## Overview

School Head Office Mobile is a cross-platform React Native CRM application designed to connect schools, administrators, parents, and students through a unified, secure platform. The codebase is architected and documented to meet NASA’s software engineering and documentation standards, ensuring maintainability, traceability, and clarity throughout the software lifecycle.

---

## Scope and Purpose

This documentation describes the School Head Office Mobile application, its architecture, installation, usage, and maintenance procedures. It is intended to provide a clear, standardized reference for developers, maintainers, and auditors, in alignment with NASA-STD-2100-91 guidelines[2].

---

## Architecture

The application follows a layered, modular architecture with strict separation of concerns:

- **Modularity:** Each component, service, and utility has a single, well-defined responsibility.
- **Type Safety:** Full TypeScript integration for compile-time error detection.
- **Reusability:** Shared components and services are abstracted for use across the app.
- **Scalability:** Supports horizontal and vertical scaling through modular design and efficient state management.
- **Maintainability:** Consistent coding standards, clear naming conventions, and comprehensive documentation.

**Technology Stack:**

- React Native
- TypeScript
- React Navigation v6
- Auth0 (authentication)
- Apollo GraphQL (data/state management)
- MongoDB (backend)
- React Native Vector Icons
- Expo (development/build tooling)

---

## Installation & Setup

### Prerequisites

- Node.js (LTS)
- npm or yarn
- React Native CLI
- Android Studio/Xcode (for device/simulator)
- [Set up your environment](https://reactnative.dev/docs/environment-setup)

### Steps

**1. Clone the repository:**
# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:


### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let\'s make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

** Congratulations! :tada:

You\'ve successfully run and modified your React Native App. :partying_face:
---
## Project Structure
schoolheadofficemobile/
## Project Structure
schoolheadofficemobile/
├── auth/
│   ├── auth0Config.ts         # Auth0 configuration parameters.
│   ├── authGraphQL.ts         # GraphQL operations related to auth.
│   ├── authService.ts         # Main business logic & API calls.
│   ├── AuthContext.tsx        # Context provider for auth state.
│   ├── nasaLogger.ts          # NASA-style logging utility.
│   └── README.md              
├── src/
│   ├── components/
│   │   ├── atoms/
│   │   │   ├──                 # Atomic components
│   │   ├── molecules/
│   │   │   ├──                 # Molecule components
│   │   ├── organisms/
│   │   │   ├──                 # Organism components
│   │   ├── screens/
│   │   │   ├──                 # Component-level screens
│   │   ├── templates/
│   │   │   ├──                 # Template components
│   │   ├── AuthButton.tsx
│   │   ├── PrimaryToggleSelector.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── RoleSwitchButton.tsx
│   │   ├── SchoolSwitcher.tsx
│   │   └── ToggleSelector.tsx
│   ├── mock/
│   │   └── factories/
│   │       ├── userFactory.ts
│   │       ├── schoolFactory.ts
│   │       ├── learnerFactory.ts
│   │       └── index.ts        # Re-exports all factories
│   ├── navigation/
│   │   ├── AppNavigator.tsx          # Root navigator, decides between Auth/Main flows
│   │   ├── AuthNavigator.tsx         # Stack for login screens
│   │   ├── MainNavigator.tsx         # Conditional router for authenticated users
│   │   ├── AdminNavigator.tsx        # Tab navigator for Admin role
│   │   ├── GuestNavigator.tsx        # Tab navigator for Guest role
│   │   ├── ParentNavigator.tsx       # Tab navigator for Parent role
│   │   ├── index.ts                  # Exports for easy imports
│   │   └── README.md                 # High-level documentation
│   ├── screens/
│   │   ├── admin/                    # Role-specific screens
│   │   │   ├── AdminDashboardScreen.tsx
│   │   │   └── onboarding/
│   │   │       ├── AdminOnboardingNavigator.tsx    # Main Stack Navigator
│   │   │       ├── CreateGradesScreen.tsx          # Grade creation interface
│   │   │       ├── UploadLearnersScreen.tsx        # Learner upload interface
│   │   │       ├── SendInvitesScreen.tsx           # SMS invitation interface
│   │   │       ├── DashboardTourScreen.tsx         # Dashboard walkthrough
│   │   │       └── SchoolProfileScreen.tsx         # School profile UI
│   │   ├── guest/                   # Role-specific screens
│   │   │   ├── ContactScreen.tsx
│   │   │   ├── GuestHomeScreen.tsx
│   │   │   ├── PublicEventsScreen.tsx
│   │   │   └── SchoolInfoScreen.tsx
│   │   ├── parent/                  # Role-specific screens
│   │   │   └── ParentDashboardScreen.tsx
│   │   ├── shared/                  # Screens shared by multiple roles
│   │   │   ├── HomeScreen.tsx
│   │   │   └── ProfileScreen.tsx
│   │   ├── auth/                    # Authentication-related screens
│   │   │   ├── LoginScreen.tsx
│   │   │   └── CompleteProfileScreen.tsx  # For users without an email
│   │   └── SplashScreen.tsx         # Initial loading screen
│   ├── theme/
│   │   ├── colors.ts
│   │   └── typography.ts
│   ├── types/                      # Centralized type definitions
│   │   ├── Navigation.ts
│   │   ├── User.ts
│   │   └── Common.ts
│   ├── services/                   # Service layer / API calls
│   ├── types.ts                    # TypeScript type definitions
│   ├── utils.ts                    # Utility functions
│   ├── constants.ts                # Configuration constants
│   └── index.ts                   # Main export file
└── README.md

---
## Key Features

**Role-based Access Control:**

- **Administrators:** Dashboard, school management, analytics, user management, communication, multi-school support.
- **Parents:** Child progress tracking, attendance, grades, messaging, calendar, multi-child support.
- **Teachers:** Class management, grades, attendance, parent communication, assignments.
- **Students:** Personal dashboard, grades, calendar, messaging.

---

## Component & Service Documentation

- **Components:** Modular, reusable, and documented in `src/components/`.
- **Services:** API and authentication logic in `src/api/` and `auth/`.
- **Navigation:** Role-based routing in `src/navigation/` with extensive logging and documentation.

---

## Navigation System

- **AppNavigator:** Root navigator, switches between Auth and Main stacks.
- **AuthNavigator:** Handles pre-auth screens (e.g., Login).
- **MainNavigator:** Handles post-auth, role-based routing.
- **Role Navigators:** Separate navigators for Admin, Parent, etc.

See `src/navigation/README.md` for detailed navigation documentation.

---

## Type Definitions

All types and interfaces are centralized in `src/types/` for consistency and maintainability.

---

## Usage Examples

- See `src/screens/` for example screen implementations.
- See `src/components/` for reusable UI components.

---

## Development Guidelines

- Follow NASA software documentation and coding standards.
- Use TypeScript for all new code.
- Write clear, concise, and comprehensive JSDoc comments.
- Ensure all new features include documentation and tests.

---

## Testing

- Unit tests for components and services (see `__tests__/`).
- End-to-end tests using Detox or similar.
- Linting and type-checking as part of CI.

---

## Deployment

- Build using Expo or React Native CLI.
- Follow NASA and organization-specific deployment procedures.
- Document all deployments and changes.

---

## Contributing

- Follow the contributing guidelines in `CONTRIBUTING.md`.
- All contributions must adhere to NASA documentation and coding standards.

---

## License

Distributed under the MIT License. See `LICENSE` for details.

---

*This documentation is structured and maintained in accordance with the [NASA Software Documentation Standard (NASA-STD-2100-91)][2] and [best practices for research software README files][3]. For further information, see the [NASA Software Documentation Standard PDF][2].*

[2]: https://ntrs.nasa.gov/api/citations/19980228459/downloads/19980228459.pdf  
[3]: https://data.research.cornell.edu/data-management/sharing/readme/

## Authentication Flow

The following diagram illustrates the authentication flow within the system, detailing how users are authenticated via Auth0 and how their identities are managed within the GraphQL server.

![Authentication Flow Diagram](src/assets/mermaid%20diadram%20authentication%20flow.png)

## 📊 Mermaid Diagram: GraphQL Architecture

The following diagram illustrates the GraphQL Architecture

GraphQL is a query language for APIs and a runtime for fulfilling those queries with your data.

How it works:

Client sends a query or mutation specifying what data it needs.

GraphQL Server matches that with a resolver function.

Resolvers connect to MongoDB (via Mongoose) and fetch or update data.

The response is shaped exactly as requested by the client.

![Mermaid Diagram: GraphQL Architecture](src/assets/mermaid%20graphql.png)

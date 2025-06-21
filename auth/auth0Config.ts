/**
 * ==================================================================================
 * AUTHENTICATION MODULE - AUTH0 CONFIGURATION
 * ==================================================================================
 *
 * This file centralizes all Auth0-related configuration parameters, making them
 * easily manageable and preventing hardcoding across multiple files.
 *
 * Best Practice: In a production environment, sensitive details like `clientId`
 * should ideally be loaded from environment variables or a secure configuration service,
 * rather than being hardcoded directly in the source code.
 *
 * @author Kagiso
 * @version 1.0.0 // Extracted from AuthContext.tsx
 * @created 2025-06-21
 */

import { Platform } from 'react-native';
import { nasaLog } from './nasaLogger'; // Import NASA-style logger

/**
 * Auth0 configuration object.
 * Contains domain, client ID, and dynamic redirect URIs for different platforms.
 */
interface Auth0Config {
  domain: string;
  clientId: string;
  redirectUri?: string; // Redirect URI can be optional depending on the Auth0 flow
}

nasaLog('INFO', 'AUTH_CONFIG', 'Initializing Auth0 Configuration', {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
  platform: Platform.OS, // Log the current platform for context
});

export const auth0Config: Auth0Config = {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
  // Dynamic redirect URI based on React Native platform.
  // This ensures the callback URL is correct for both iOS and Android builds.
  redirectUri: Platform.select({
    ios: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/ios/com.schoolheadofficemobile/callback',
    android: 'com.schoolheadofficemobile://dev-t0o26rre86m7t8lo.us.auth0.com/android/com.schoolheadofficemobile/callback',
  }),
};

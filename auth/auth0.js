/**
 * @file auth/auth0.ts
 * @description Exports the configuration required to initialize the Auth0 client.
 * It is crucial that this file ONLY exports the configuration object and does NOT
 * create an instance of the Auth0 client. The client instance must be created
*  within the React component tree (e.g., in AuthProvider) to have access to the
*  native Android/iOS context.
 * @author kagiso
 * @version 3.0.0
 */

// This object contains your specific Auth0 application credentials.
export const auth0Config = {
  domain: 'dev-t0o26rre86m7t8lo.us.auth0.com',
  clientId: 'aCFZp2rd7FgVGLoAS0JY7mWT7Zv3Rwri',
};
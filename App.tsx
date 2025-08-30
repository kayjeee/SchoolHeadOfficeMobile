import React from 'react';
import { ApolloProvider } from '@apollo/client/react';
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

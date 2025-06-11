import React from 'react';
import { ApolloProvider } from '@apollo/client';
import { AuthProvider } from './auth/AuthContext';
import apolloClient from './apollo/client';
import AppNavigation from './src/navigation/AppNavigation';

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <AppNavigation /> {/* This should be your only top-level component */}
      </AuthProvider>
    </ApolloProvider>
  );
}

import React from 'react';
import { ApolloProvider } from '@apollo/client';
import { AuthProvider } from './auth/AuthContext';
import apolloClient from './apollo/client';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <AppNavigator /> {/* This is  my only top-level component */}
      </AuthProvider>
    </ApolloProvider>
  );
}

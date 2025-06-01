// App.tsx
import React from 'react';
import { ApolloProvider } from '@apollo/client';
import LoginScreen from './src/screens/LoginScreen';
import { AuthProvider } from './auth/AuthContext';
import  apolloClient  from './apollo/client'; // We'll modify this

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    </ApolloProvider>
  );
}
// auth/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { updateApolloClient } from '../apollo/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);

  // Update Apollo Client whenever accessToken changes
  useEffect(() => {
    updateApolloClient(accessToken);
  }, [accessToken]);

  return (
    <AuthContext.Provider value={{ accessToken, setAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
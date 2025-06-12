/**
 * @component ParentDashboardScreen
 * @description The main dashboard screen for users with the 'parent' role.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../../../auth/AuthContext';
import { colors } from '../../theme/colors';

/**
 * Renders the primary dashboard for a parent, welcoming them to the app.
 *
 * @returns {JSX.Element} The parent dashboard UI.
 */
export default function ParentDashboardScreen(): JSX.Element {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Parent Dashboard</Text>
      <Text style={styles.subtitle}>Welcome, {user?.name || 'Parent'}!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background, // Assuming a background color from theme
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 18,
    color: colors.text,
    marginTop: 8,
  },
});
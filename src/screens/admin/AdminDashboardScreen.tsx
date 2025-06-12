/**
 * @component AdminDashboardScreen
 * @description The main dashboard screen for users with the 'admin' role, providing access to administrative functions.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../../auth/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
// Correct import for react-native-vector-icons
import Icon from 'react-native-vector-icons/Ionicons';

// Define a type for the action cards for better maintainability
type AdminAction = {
  title: string;
  description: string;
  icon: string; // Icon name string for Ionicons
  screen: string; // The screen name to navigate to
  color: string;
};

// These actions will eventually navigate to real screens
const adminActions: AdminAction[] = [
  {
    title: 'Manage Users',
    description: 'View, edit, or suspend user accounts.',
    icon: 'people-sharp',
    screen: 'ManageUsers', // This should match a name in AdminTabParamList or another stack
    color: '#3498db',
  },
  {
    title: 'View Reports',
    description: 'Access application usage and activity reports.',
    icon: 'stats-chart',
    screen: 'Reports',
    color: '#2ecc71',
  },
  {
    title: 'System Settings',
    description: 'Configure application-wide settings.',
    icon: 'settings-sharp',
    screen: 'SystemSettings',
    color: '#9b59b6',
  },
  {
    title: 'Content Moderation',
    description: 'Review and approve user-generated content.',
    icon: 'shield-checkmark',
    screen: 'ModerationQueue',
    color: '#f1c40f',
  },
];

/**
 * Renders the primary dashboard for an administrator. It displays a personalized welcome
 * message and a grid of action cards for navigating to various management sections of the app.
 *
 * This component depends on the `useAuth` hook for user data and `useNavigation` for routing.
 *
 * @returns {JSX.Element} The rendered admin dashboard screen.
 */
export default function AdminDashboardScreen(): JSX.Element {
  const { user } = useAuth();
  const navigation = useNavigation();

  const handleActionPress = (action: AdminAction) => {
    console.log(`[AdminDashboard] Navigating to ${action.screen}...`);
    // In a real implementation, you would navigate:
    // navigation.navigate(action.screen);
    // For now, we'll just log it.
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.subtitle}>
            Welcome back, {user?.name || 'Admin'}!
          </Text>
        </View>

        <View style={styles.actionsGrid}>
          {adminActions.map((action) => (
            <TouchableOpacity
              key={action.title}
              style={styles.actionCard}
              onPress={() => handleActionPress(action)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: action.color }]}>
                <Icon name={action.icon} size={32} color={colors.white} />
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDescription}>{action.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.lightGray,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  headerContainer: {
    marginBottom: 24,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    marginBottom: 4,
  },
  subtitle: {
    ...typography.p,
    fontSize: 18,
    color: colors.textSecondary,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    width: '48%', // Two cards per row with some space
    marginBottom: 16,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});

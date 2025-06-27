/**
 * @component AdminDashboardScreen
 * @description The main dashboard screen for users with the 'admin' role, themed dynamically with school and user data.
 * @author kagiso
 * @version 1.1.0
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
import Icon from 'react-native-vector-icons/Ionicons';

import { useAuth } from '../../../auth/AuthContext';
import { useAppTheme } from '../../theme/ThemeContext';
import SchoolSwitcher from '../../components/SchoolSwitcher';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

type AdminAction = {
  title: string;
  description: string;
  icon: string;
  screen: string;
  color: string;
};

const adminActions: AdminAction[] = [
  {
    title: 'Manage Users',
    description: 'View, edit, or suspend user accounts.',
    icon: 'people-sharp',
    screen: 'ManageUsers',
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

export default function AdminDashboardScreen(): JSX.Element {
  const { user } = useAuth();
  const navigation = useNavigation();
  const { primaryColor, currentSchool } = useAppTheme();

  const handleActionPress = (action: AdminAction) => {
    console.log(`[AdminDashboard] Navigating to ${action.screen}...`);
    // navigation.navigate(action.screen); // Enable when screens are defined
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <SchoolSwitcher />

        <View style={[styles.schoolHeader, { backgroundColor: primaryColor }]}>
          <Text style={styles.schoolName}>
            {currentSchool?.schoolName || 'Admin Dashboard'}
          </Text>
        </View>

        <View style={styles.headerContainer}>
          <Text style={[styles.title, { color: primaryColor }]}>Admin Dashboard</Text>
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
  schoolHeader: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 12,
  },
  schoolName: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerContainer: {
    marginBottom: 24,
  },
  title: {
    ...typography.h1,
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
    width: '48%',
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

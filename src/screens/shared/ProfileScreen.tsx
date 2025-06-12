/**
 * @component ProfileScreen
 * @description Displays the authenticated user's profile information and provides a logout option.
 * This is a shared component intended to be used across different user role navigators.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Button,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../../auth/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
// Correct import for react-native-vector-icons
import Icon from 'react-native-vector-icons/Ionicons';

/**
 * Renders the profile screen for the currently authenticated user.
 * It retrieves the user's data and logout function from the `AuthContext`.
 * It displays the user's avatar, name, email, and assigned roles,
 * and includes a button to initiate the logout process.
 *
 * This component depends on the `useAuth` hook to provide user data.
 * It does not accept any props directly.
 *
 * @returns {JSX.Element} The rendered profile screen component.
 */
export default function ProfileScreen(): JSX.Element {
  const { user, logout } = useAuth();

  /**
   * Handles the press event for the logout button.
   * It presents a confirmation dialog to the user before proceeding.
   * If confirmed, it calls the `logout` function from the AuthContext.
   */
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            console.log('[ProfileScreen] User confirmed logout. Calling logout() from context.');
            await logout();
            // No navigation needed here. The AppNavigator will automatically
            // react to the change in auth state and switch to the AuthNavigator.
          },
        },
      ],
      { cancelable: true }
    );
  };

  // While the MainNavigator should prevent this, it's safe to handle a null user case.
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.name}>Loading Profile...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.profileCard}>
        {user.picture ? (
          <Image source={{ uri: user.picture }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Icon name="person" size={60} color={colors.primary} />
          </View>
        )}
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email || 'No email provided'}</Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.detailsTitle}>Account Information</Text>
        <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Assigned Roles:</Text>
            <Text style={styles.detailValue}>{user.roles.join(', ')}</Text>
        </View>
      </View>

      <View style={styles.logoutButtonContainer}>
        <Button title="Logout" onPress={handleLogout} color={colors.danger} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lightGray, // A neutral background
    alignItems: 'center',
    padding: 20,
  },
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  avatarPlaceholder: {
    backgroundColor: colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    ...typography.h1,
    color: colors.text,
    textAlign: 'center',
  },
  email: {
    ...typography.p,
    color: colors.textSecondary,
    marginTop: 4,
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 24,
    width: '100%',
    marginTop: 20,
  },
  detailsTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.primary,
      marginBottom: 16,
  },
  detailItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.lightGray,
  },
  detailLabel: {
      fontSize: 16,
      color: colors.textSecondary,
      fontWeight: '500',
  },
  detailValue: {
      fontSize: 16,
      color: colors.text,
      textTransform: 'capitalize',
  },
  logoutButtonContainer: {
    marginTop: 'auto', // Pushes the button to the bottom
    width: '100%',
    paddingTop: 20,
  },
});

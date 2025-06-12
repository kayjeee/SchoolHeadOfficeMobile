/**
 * @component SplashScreen
 * @description A simple screen displayed during initial app load or async operations.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

/**
 * Renders a full-screen view with a loading indicator.
 *
 * @returns {JSX.Element} The splash screen UI.
 */
export default function SplashScreen(): JSX.Element {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>Loading Application...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.secondary,
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text,
  },
});
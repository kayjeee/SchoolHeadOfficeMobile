// components/RoleSwitchButton.tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

type Props = {
  currentMode: UserRole;
  availableRoles: UserRole[];
  onSwitch: (role: UserRole) => void;
};

const RoleSwitchButton = ({ currentMode, availableRoles, onSwitch }: Props) => {
  // Filter out current role and map to buttons
  const otherRoles = availableRoles.filter(role => role !== currentMode);

  return (
    <View style={styles.container}>
      {otherRoles.map(role => (
        <TouchableOpacity
          key={role}
          style={styles.button}
          onPress={() => onSwitch(role)}
        >
          <Text style={styles.text}>Switch to {role}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// Add appropriate styles
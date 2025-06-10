// src/components/PrimaryToggleSelector.tsx
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function PrimaryToggleSelector({
  selected,
  onChange,
}: {
  selected: 'signin' | 'signup';
  onChange: (mode: 'signin' | 'signup') => void;
}) {
  return (
    <View style={styles.toggleContainer}>
      {['signin', 'signup'].map((type) => (
        <TouchableOpacity
          key={type}
          onPress={() => onChange(type as any)}
          style={[
            styles.toggleButton,
            selected === type && styles.selected,
          ]}
        >
          <Text style={selected === type ? styles.selectedText : styles.unselectedText}>
            {type === 'signin' ? 'Sign In' : 'Sign Up'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  selectedText: {
    color: '#fff',
    fontWeight: '600',
  },
  unselectedText: {
    color: colors.textSecondary,
  },
});

// src/components/ToggleSelector.tsx
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function ToggleSelector({ selected, onChange }: {
  selected: 'personal' | 'business';
  onChange: (mode: 'personal' | 'business') => void;
}) {
  return (
    <View style={styles.toggleContainer}>
      {['personal', 'business'].map((type) => (
        <TouchableOpacity
          key={type}
          onPress={() => onChange(type as any)}
          style={[
            styles.toggleButton,
            selected === type && styles.selected,
          ]}
        >
          <Text style={selected === type ? styles.selectedText : styles.unselectedText}>
            {type === 'personal' ? 'Personal' : 'Business'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 16,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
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

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

const SchoolSwitcher = () => {
  const { schools, currentSchool, setCurrentSchool, primaryColor } = useAppTheme();

  if (!schools.length || schools.length <= 1) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Active School:</Text>
      <View style={styles.schoolContainer}>
        {schools.map(school => (
          <TouchableOpacity
            key={school._id}
            style={[
              styles.schoolButton,
              currentSchool?._id === school._id && {
                backgroundColor: primaryColor,
                borderColor: primaryColor,
              }
            ]}
            onPress={() => setCurrentSchool(school)}
          >
            <Text style={[
              styles.schoolText,
              currentSchool?._id === school._id && styles.activeSchoolText
            ]}>
              {school.schoolName}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  label: {
    fontWeight: '500',
    marginBottom: 5,
  },
  schoolContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  schoolButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  schoolText: {
    fontSize: 14,
  },
  activeSchoolText: {
    color: 'white',
    fontWeight: '500',
  },
});

export default SchoolSwitcher;
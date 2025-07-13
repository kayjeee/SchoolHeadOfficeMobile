import React from 'react';
import { View, StyleSheet } from 'react-native';

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => {
  return (
    <View style={styles.container}>
      <View style={[styles.progress, { width: `${progress * 100}%` }]} />
      <View style={styles.steps}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={[
              styles.step,
              step <= Math.ceil(progress * 4) && styles.activeStep,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progress: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  steps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  step: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#BDBDBD',
  },
  activeStep: {
    backgroundColor: '#007AFF',
  },
});

export default ProgressBar;
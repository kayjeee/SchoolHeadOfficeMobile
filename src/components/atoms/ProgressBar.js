// src/components/atoms/ProgressBar/ProgressBar.js
import React from 'react';
import { View, StyleSheet } from 'react-native';

/**
 * @typedef {object} ProgressBarProps
 * @property {number} progress - The current progress (between 0 and 1).
 * @property {string} [color='#007AFF'] - The color of the filled progress bar.
 * @property {string} [backgroundColor='#E5E5EA'] - The background color of the progress bar.
 * @property {object} [style] - Optional style object for the container.
 */

/**
 * A simple progress bar component.
 *
 * @component
 * @param {ProgressBarProps} props - The component's properties.
 * @example
 * <ProgressBar progress={0.5} />
 *
 * @example
 * <ProgressBar progress={0.75} color="green" style={{ height: 10 }} />
 */
const ProgressBar = ({ progress, color = '#007AFF', backgroundColor = '#E5E5EA', style }) => {
  const fillWidth = `${Math.max(0, Math.min(1, progress)) * 100}%`;

  return (
    <View style={[styles.progressBarBackground, { backgroundColor }, style]}>
      <View style={[styles.progressBarFill, { width: fillWidth, backgroundColor: color }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
  },
});

export default ProgressBar;

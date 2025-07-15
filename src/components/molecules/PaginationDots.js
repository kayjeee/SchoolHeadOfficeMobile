// src/components/molecules/PaginationDots/PaginationDots.js
import React from 'react';
import { View, StyleSheet } from 'react-native';


/**
 * @typedef {object} PaginationDotsProps
 * @property {number} totalSteps - The total number of steps/dots.
 * @property {number} currentIndex - The index of the currently active dot (0-based).
 * @property {string} [activeColor='#007AFF'] - The color of the active dot.
 * @property {string} [inactiveColor='#E5E5EA'] - The color of inactive dots.
 * @property {object} [style] - Optional style object for the container.
 */

/**
 * A component to display a series of dots indicating pagination progress.
 *
 * @component
 * @param {PaginationDotsProps} props - The component's properties.
 * @example
 * <PaginationDots totalSteps={4} currentIndex={1} />
 *
 * @example
 * <PaginationDots totalSteps={3} currentIndex={0} activeColor="green" />
 */
const PaginationDots = ({ totalSteps, currentIndex, activeColor = '#007AFF', inactiveColor = '#E5E5EA', style }) => {

  return (
    <View style={[styles.dotsContainer, style]}>
      {Array.from({ length: totalSteps }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            { backgroundColor: index === currentIndex ? activeColor : inactiveColor },
            index === currentIndex && styles.activeDot,
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 16, // Active dot is slightly wider
  },
});

export default PaginationDots;

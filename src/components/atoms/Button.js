// src/components/atoms/Button/Button.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

/**
 * @typedef {object} ButtonProps
 * @property {string} title - The text displayed on the button.
 * @property {function(): void} onPress - Callback function when the button is pressed.
 * @property {object} [style] - Optional style object to apply to the button container.
 * @property {object} [textStyle] - Optional style object to apply to the button text.
 * @property {boolean} [disabled=false] - If true, the button will be disabled and unpressable.
 */

/**
 * A reusable atomic button component with a solid background.
 *
 * @component
 * @param {ButtonProps} props - The component's properties.
 * @example
 * <Button title="Submit" onPress={() => console.log('Submit pressed')} />
 *
 * @example
 * <Button title="Cancel" onPress={() => console.log('Cancel pressed')} style={{ backgroundColor: 'red' }} textStyle={{ color: 'white' }} disabled={true} />
 */
const Button = ({ title, onPress, style, textStyle, disabled = false }) => {
  const handlePress = () => {
    if (disabled) {
      // Disabled button pressed - no action
      return;
    }
    onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.button, style, disabled && styles.disabledButton]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.buttonText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#007AFF', // Default primary blue
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#cccccc',
  },
});

export default Button;

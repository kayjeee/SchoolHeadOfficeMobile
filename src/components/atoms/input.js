// src/components/atoms/Input/Input.js
import React from 'react';
import { TextInput, StyleSheet, View, Text } from 'react-native';
import Logger from '../../../utils/logger'; // Adjust path as needed

const logger = new Logger('InputAtom');

/**
 * @typedef {import('react-native').TextInputProps} TextInputNativeProps
 */

/**
 * @typedef {object} InputProps
 * @property {string} [label] - Optional label for the input field.
 * @property {string} [errorText] - Optional error message to display below the input.
 * @property {TextInputNativeProps} [textInputProps] - Props to pass directly to the TextInput component.
 * @property {object} [style] - Optional style object for the container View.
 */

/**
 * A reusable styled TextInput component with optional label and error display.
 *
 * @component
 * @param {InputProps} props - The component's properties.
 * @example
 * <Input label="Email" placeholder="Enter your email" keyboardType="email-address" />
 *
 * @example
 * <Input label="Password" placeholder="Enter password" secureTextEntry errorText="Password is too short" />
 */
const Input = ({ label, errorText, style, ...textInputProps }) => {
  logger.debug('Input rendering with props:', { label, errorText, textInputProps });
  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, errorText && styles.inputError]}
        placeholderTextColor="#999"
        {...textInputProps}
        onChangeText={(text) => {
          logger.debug('Input text changed:', { label, text });
          if (textInputProps.onChangeText) {
            textInputProps.onChangeText(text);
          }
        }}
        onBlur={(e) => {
          logger.debug('Input blurred:', { label, text: e.nativeEvent.text });
          if (textInputProps.onBlur) {
            textInputProps.onBlur(e);
          }
        }}
      />
      {errorText && <Text style={styles.errorText}>{errorText}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    color: '#333',
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    marginTop: 4,
    fontSize: 13,
  },
});

export default Input;

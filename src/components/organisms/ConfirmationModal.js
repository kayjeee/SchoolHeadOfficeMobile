// src/components/organisms/ConfirmationModal/ConfirmationModal.js
import React from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import Button from '../../components/atoms/Button'; // Reusing our custom Button atom
import TextButton from '../../components/atoms/TextButton'; // Reusing our custom TextButton atom

/**
 * @typedef {object} ConfirmationModalProps
 * @property {boolean} visible - Controls the visibility of the modal.
 * @property {string} title - The title of the confirmation dialog.
 * @property {string} message - The main message/question for the user.
 * @property {function(): void} onConfirm - Callback function when the confirm button is pressed.
 * @property {function(): void} onCancel - Callback function when the cancel button is pressed.
 * @property {string} [confirmText='Confirm'] - Text for the confirm button.
 * @property {string} [cancelText='Cancel'] - Text for the cancel button.
 * @property {boolean} [isDestructive=false] - If true, the confirm button will be styled as destructive (e.g., red).
 */

/**
 * A generic confirmation modal component to replace native `Alert` for confirmations.
 *
 * @component
 * @param {ConfirmationModalProps} props - The component's properties.
 * @example
 * <ConfirmationModal
 * visible={showModal}
 * title="Delete Item?"
 * message="Are you sure you want to delete this item? This action cannot be undone."
 * onConfirm={() => { console.log('Item deleted'); setShowModal(false); }}
 * onCancel={() => setShowModal(false)}
 * confirmText="Delete"
 * isDestructive={true}
 * />
 */
const ConfirmationModal = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
}) => {
  if (!visible) {
    return null;
  }
  

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel} // Handles Android back button
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.buttonRow}>
            <TextButton title={cancelText} onPress={onCancel} style={styles.cancelButton} />
            <Button
              title={confirmText}
              onPress={onConfirm}
              style={[styles.confirmButton, isDestructive && styles.destructiveButton]}
              textStyle={styles.confirmButtonText}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 10, // Spacing between buttons
  },
  cancelButton: {
    flex: 1,
    // TextButton has no background by default, so no need for specific style here
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#007AFF', // Default confirm color
  },
  confirmButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  destructiveButton: {
    backgroundColor: '#FF3B30', // Red for destructive actions
  },
});

export default ConfirmationModal;

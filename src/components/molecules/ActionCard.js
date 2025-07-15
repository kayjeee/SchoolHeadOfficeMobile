// src/components/molecules/ActionCard/ActionCard.js
import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons'; // Assuming Ionicons is installed

/**
 * @typedef {object} ActionCardProps
 * @property {string} title - The main title of the action card.
 * @property {string} description - A brief description of the action.
 * @property {string} iconName - The name of the Ionicons icon to display.
 * @property {string} iconColor - The background color for the icon container.
 * @property {function(): void} onPress - Callback function when the card is pressed.
 * @property {object} [style] - Optional style object for the card container.
 */

/**
 * A reusable card component for displaying actionable items, often used in dashboards.
 * Includes an icon, title, and description.
 *
 * @component
 * @param {ActionCardProps} props - The component's properties.
 * @example
 * <ActionCard
 * title="Manage Users"
 * description="View, edit, or suspend user accounts."
 * iconName="people-sharp"
 * iconColor="#3498db"
 * onPress={() => console.log('Manage Users pressed')}
 * />
 */
const ActionCard = ({ title, description, iconName, iconColor, onPress, style }) => {
  return (
    <TouchableOpacity
      style={[styles.actionCard, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconColor }]}>
        <Icon name={iconName} size={32} color="#ffffff" />
      </View>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionDescription}>{description}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  actionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    width: '48%', // Designed for a two-column grid
    marginBottom: 16,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
});

export default ActionCard;

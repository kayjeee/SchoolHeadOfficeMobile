// src/components/molecules/OnboardingCard/OnboardingCard.js
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

/**
 * @typedef {object} OnboardingCardProps
 * @property {string} featureText - The text for the feature badge (e.g., "📢 Announcements").
 * @property {string} title - The main title of the onboarding step.
 * @property {string} description - The detailed description of the onboarding step.
 * @property {React.ReactNode} [children] - Optional additional content to render inside the card.
 * @property {object} [style] - Optional style object for the card container.
 */

/**
 * A card component specifically designed for onboarding tour steps.
 * It displays a feature badge, title, and description.
 *
 * @component
 * @param {OnboardingCardProps} props - The component's properties.
 * @example
 * <OnboardingCard
 * featureText="📢 Announcements"
 * title="Announcements Hub"
 * description="Create and manage school-wide announcements with ease."
 * />
 */
const OnboardingCard = ({ featureText, title, description, children, style }) => {

  return (
    <ScrollView contentContainerStyle={[styles.card, style]}>
      <View style={styles.featureBadge}>
        <Text style={styles.featureText}>{featureText}</Text>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    minHeight: 300,
    justifyContent: 'center',
  },
  featureBadge: {
    backgroundColor: '#E6F7FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  featureText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  cardContent: {
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  cardDescription: {
    fontSize: 16,
    color: '#6C6C70',
    lineHeight: 24,
  },
});

export default OnboardingCard;

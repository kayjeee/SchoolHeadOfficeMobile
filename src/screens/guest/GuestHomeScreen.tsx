/**
 * @component GuestHomeScreen
 * @description Home screen for guest users. Provides a welcome message,
 * highlights key features, and offers quick navigation to public school info,
 * events, and contact options.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

export default function GuestHomeScreen(): JSX.Element {
  const navigation = useNavigation();

  // Quick navigation cards
  const features = [
    {
      title: 'Browse Schools',
      description: 'View available schools, their programs, and facilities.',
      icon: 'school-outline',
      route: 'SchoolInfo',
    },
    {
      title: 'Public Events',
      description: 'See upcoming open days, tours, and community events.',
      icon: 'calendar-outline',
      route: 'Events',
    },
    {
      title: 'Contact Us',
      description: 'Get in touch with the school administration.',
      icon: 'call-outline',
      route: 'Contact',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Icon name="person-circle-outline" size={64} color="#007AFF" />
        <Text style={styles.title}>Welcome, Guest!</Text>
        <Text style={styles.subtitle}>
          Explore our school community. Browse public information, events, and contact options.
        </Text>
      </View>

      <View style={styles.featuresSection}>
        {features.map((feature) => (
          <TouchableOpacity
            key={feature.title}
            style={styles.featureCard}
            onPress={() => navigation.navigate(feature.route as never)}
            activeOpacity={0.8}
          >
            <Icon name={feature.icon} size={32} color="#007AFF" style={styles.featureIcon} />
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
            <Icon name="chevron-forward" size={24} color="#C7C7CC" />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#222',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    marginHorizontal: 8,
  },
  featuresSection: {
    marginTop: 12,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  featureIcon: {
    marginRight: 16,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});

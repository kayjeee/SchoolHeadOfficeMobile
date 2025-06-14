/**
 * @component PublicEventsScreen
 * @description Displays a list of upcoming public events accessible to guest users.
 * Allows navigation to detailed event view.
 * @author kagiso
 * @version 1.0.0
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

type Event = {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
};

const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Open Day 2025',
    date: '2025-07-10',
    location: 'Main Campus Hall',
    description: 'Tour our campus, meet staff, and ask questions.',
  },
  {
    id: '2',
    title: 'Science Fair',
    date: '2025-08-05',
    location: 'Science Block',
    description: 'See student projects and demonstrations.',
  },
  {
    id: '3',
    title: 'Parent-Teacher Meet & Greet',
    date: '2025-09-15',
    location: 'Auditorium',
    description: 'Connect with teachers and learn about our programs.',
  },
];

export default function PublicEventsScreen(): JSX.Element {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  // Pull-to-refresh handler (replace with real data fetching if needed)
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };

  const renderEvent = ({ item }: { item: Event }) => (
    <TouchableOpacity
      style={styles.eventCard}
      activeOpacity={0.85}
      onPress={() =>
        navigation.navigate('EventDetails' as never, { eventId: item.id } as never)
      }
    >
      <View style={styles.eventIcon}>
        <Icon name="calendar-outline" size={28} color="#007AFF" />
      </View>
      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventMeta}>
          <Icon name="time-outline" size={14} color="#8E8E93" />{' '}
          {new Date(item.date).toLocaleDateString()}
        </Text>
        <Text style={styles.eventMeta}>
          <Icon name="location-outline" size={14} color="#8E8E93" /> {item.location}
        </Text>
        <Text style={styles.eventDescription}>{item.description}</Text>
      </View>
      <Icon name="chevron-forward" size={22} color="#C7C7CC" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_EVENTS}
        keyExtractor={(item) => item.id}
        renderItem={renderEvent}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="calendar-outline" size={48} color="#C7C7CC" />
            <Text style={styles.emptyText}>No public events available at the moment.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  listContent: {
    padding: 16,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  eventIcon: {
    marginRight: 16,
    marginTop: 2,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  eventMeta: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventDescription: {
    fontSize: 14,
    color: '#444',
    marginTop: 6,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
});

/**
 * @component SchoolInfoScreen
 * @description Public school information screen for guest users to browse
 * available schools, their programs, facilities, and basic details.
 * Provides read-only access to school data.
 * @author kagiso
 * @version 1.0.0
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../../auth/AuthContext';
import { useNavigation } from '@react-navigation/native';

// NASA-style log formatter for this component
const nasaLog = (severity: string, message: string, context?: object) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    severity,
    module: 'SCHOOL_INFO',
    message,
    ...context
  };
  console.log(JSON.stringify(logEntry));
};

interface School {
  _id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  type: 'primary' | 'secondary' | 'combined';
  studentCount: number;
  established: number;
  description: string;
  facilities: string[];
  programs: string[];
}

/**
 * School Information Screen Component
 * Displays public school data for guest users
 */
export default function SchoolInfoScreen(): JSX.Element {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [schools, setSchools] = useState<School[]>([]);
  const [filteredSchools, setFilteredSchools] = useState<School[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'primary' | 'secondary' | 'combined'>('all');

  // Component initialization
  useEffect(() => {
    nasaLog('INFO', 'SchoolInfoScreen mounted', {
      userId: user?.auth0Id,
      userEmail: user?.email,
      userRoles: user?.roles
    });

    initializeScreen();
    
    return () => {
      nasaLog('DEBUG', 'SchoolInfoScreen unmounted');
    };
  }, []);

  // Filter schools when search or filter changes
  useEffect(() => {
    filterSchools();
  }, [schools, searchQuery, selectedFilter]);

  /**
   * Initialize screen data and load schools
   */
  const initializeScreen = async () => {
    nasaLog('DEBUG', 'Initializing school info screen');
    
    try {
      await loadSchools();
      nasaLog('INFO', 'School info screen initialized successfully');
    } catch (error: any) {
      nasaLog('ERROR', 'Failed to initialize school info screen', {
        error: error.message,
        stack: error.stack
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Load schools data from API or mock data
   */
  const loadSchools = async () => {
    nasaLog('DEBUG', 'Loading schools data');
    
    try {
      // Mock data - replace with actual API call
      const mockSchools: School[] = [
        {
          _id: '1',
          name: 'Sunnydale Primary School',
          address: '123 Education Street, Johannesburg, 2001',
          phone: '+27 11 123 4567',
          email: 'info@sunnydaleprimary.edu.za',
          type: 'primary',
          studentCount: 450,
          established: 1985,
          description: 'A nurturing primary school focused on holistic education and character development.',
          facilities: ['Library', 'Computer Lab', 'Sports Field', 'Art Room', 'Music Room'],
          programs: ['Academic Excellence', 'Sports Development', 'Arts & Culture', 'Environmental Studies']
        },
        {
          _id: '2',
          name: 'Riverside High School',
          address: '456 Knowledge Avenue, Sandton, 2196',
          phone: '+27 11 234 5678',
          email: 'admin@riversidehigh.edu.za',
          type: 'secondary',
          studentCount: 800,
          established: 1972,
          description: 'Excellence in secondary education with focus on preparing students for higher education.',
          facilities: ['Science Labs', 'Library', 'Auditorium', 'Swimming Pool', 'Tennis Courts', 'Cafeteria'],
          programs: ['STEM Education', 'Leadership Development', 'International Exchange', 'Career Guidance']
        },
        {
          _id: '3',
          name: 'Green Valley Combined School',
          address: '789 Learning Lane, Midrand, 1685',
          phone: '+27 11 345 6789',
          email: 'contact@greenvalley.edu.za',
          type: 'combined',
          studentCount: 650,
          established: 1995,
          description: 'Combined school offering education from Grade R through Grade 12.',
          facilities: ['Multiple Labs', 'Large Library', 'Sports Complex', 'Arts Center', 'Playground'],
          programs: ['Continuous Learning', 'Skills Development', 'Community Service', 'Technology Integration']
        }
      ];
      
      setSchools(mockSchools);
      nasaLog('INFO', 'Schools data loaded successfully', { 
        schoolCount: mockSchools.length,
        types: [...new Set(mockSchools.map(s => s.type))]
      });
    } catch (error: any) {
      nasaLog('ERROR', 'Failed to load schools data', {
        error: error.message
      });
      Alert.alert('Load Error', 'Unable to load school information. Please try again.');
    }
  };

  /**
   * Filter schools based on search query and selected filter
   */
  const filterSchools = () => {
    nasaLog('DEBUG', 'Filtering schools', {
      searchQuery,
      selectedFilter,
      totalSchools: schools.length
    });

    let filtered = schools;

    // Apply type filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(school => school.type === selectedFilter);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(school =>
        school.name.toLowerCase().includes(query) ||
        school.address.toLowerCase().includes(query) ||
        school.description.toLowerCase().includes(query)
      );
    }

    setFilteredSchools(filtered);
    nasaLog('INFO', 'Schools filtered', {
      originalCount: schools.length,
      filteredCount: filtered.length,
      appliedFilters: { searchQuery, selectedFilter }
    });
  };

  /**
   * Handle pull-to-refresh functionality
   */
  const handleRefresh = async () => {
    nasaLog('DEBUG', 'School info refresh initiated');
    setIsRefreshing(true);
    
    try {
      await loadSchools();
      nasaLog('INFO', 'School info refresh completed successfully');
    } catch (error: any) {
      nasaLog('ERROR', 'School info refresh failed', {
        error: error.message
      });
      Alert.alert('Refresh Failed', 'Unable to refresh school information. Please try again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  /**
   * Handle school selection
   */
  const handleSchoolPress = (school: School) => {
    nasaLog('INFO', 'School selected', {
      schoolId: school._id,
      schoolName: school.name
    });
    
    // Navigate to school details or show more info
    Alert.alert(
      school.name,
      `${school.description}\n\nEstablished: ${school.established}\nStudents: ${school.studentCount}`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  /**
   * Render filter buttons
   */
  const renderFilterButtons = () => {
    const filters: Array<{ key: typeof selectedFilter; label: string }> = [
      { key: 'all', label: 'All Schools' },
      { key: 'primary', label: 'Primary' },
      { key: 'secondary', label: 'Secondary' },
      { key: 'combined', label: 'Combined' }
    ];

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {filters.map(filter => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterButton,
              selectedFilter === filter.key && styles.filterButtonActive
            ]}
            onPress={() => {
              nasaLog('DEBUG', 'Filter changed', { from: selectedFilter, to: filter.key });
              setSelectedFilter(filter.key);
            }}
          >
            <Text style={[
              styles.filterButtonText,
              selectedFilter === filter.key && styles.filterButtonTextActive
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  /**
   * Render school card
   */
  const renderSchoolCard = (school: School) => {
    const typeColors = {
      primary: '#34C759',
      secondary: '#007AFF',
      combined: '#FF9500'
    };

    return (
      <TouchableOpacity
        key={school._id}
        style={styles.schoolCard}
        onPress={() => handleSchoolPress(school)}
        activeOpacity={0.7}
      >
        <View style={styles.schoolHeader}>
          <View style={styles.schoolTitleContainer}>
            <Text style={styles.schoolName}>{school.name}</Text>
            <View style={[styles.typeTag, { backgroundColor: typeColors[school.type] }]}>
              <Text style={styles.typeTagText}>{school.type.toUpperCase()}</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={24} color="#C7C7CC" />
        </View>

        <Text style={styles.schoolDescription}>{school.description}</Text>

        <View style={styles.schoolDetails}>
          <View style={styles.detailRow}>
            <Icon name="location-on" size={16} color="#8E8E93" />
            <Text style={styles.detailText}>{school.address}</Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="phone" size={16} color="#8E8E93" />
            <Text style={styles.detailText}>{school.phone}</Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="people" size={16} color="#8E8E93" />
            <Text style={styles.detailText}>{school.studentCount} students</Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="event" size={16} color="#8E8E93" />
            <Text style={styles.detailText}>Established {school.established}</Text>
          </View>
        </View>

        <View style={styles.facilitiesContainer}>
          <Text style={styles.facilitiesTitle}>Key Facilities:</Text>
          <Text style={styles.facilitiesText}>
            {school.facilities.slice(0, 3).join(' • ')}
            {school.facilities.length > 3 && ' • ...'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading school information...</Text>
      </View>
    );
  }

  nasaLog('DEBUG', 'SchoolInfoScreen render cycle', {
    schoolsCount: schools.length,
    filteredCount: filteredSchools.length,
    isRefreshing,
    searchQuery,
    selectedFilter
  });

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#8E8E93" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search schools..."
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            nasaLog('DEBUG', 'Search query changed', { query: text });
          }}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Filter Buttons */}
      {renderFilterButtons()}

      {/* Schools List */}
      <ScrollView
        style={styles.scrollContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#007AFF"
          />
        }
      >
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsText}>
            {filteredSchools.length} school{filteredSchools.length !== 1 ? 's' : ''} found
          </Text>
        </View>

        {filteredSchools.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="school" size={64} color="#C7C7CC" />
            <Text style={styles.emptyStateTitle}>No Schools Found</Text>
            <Text style={styles.emptyStateText}>
              Try adjusting your search or filter criteria
            </Text>
          </View>
        ) : (
          filteredSchools.map(renderSchoolCard)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#000000',
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  scrollContainer: {
    flex: 1,
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resultsText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  schoolCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  schoolHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  schoolTitleContainer: {
    flex: 1,
  },
  schoolName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
  },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  typeTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  schoolDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  schoolDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
    flex: 1,
  },
  facilitiesContainer: {
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
    paddingTop: 12,
  },
  facilitiesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  facilitiesText: {
    fontSize: 13,
    color: '#8E8E93',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize
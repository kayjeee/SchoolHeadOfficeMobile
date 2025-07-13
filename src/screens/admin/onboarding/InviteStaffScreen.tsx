// screens/admin/onboarding/InviteStaffScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AdminOnboardingStackParamList } from '../../navigation/AdminOnboardingNavigator';
import Icon from 'react-native-vector-icons/MaterialIcons';

type InviteStaffScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, 'InviteStaff'>;
};

const InviteStaffScreen: React.FC<InviteStaffScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('teacher');
  const [invites, setInvites] = useState<{email: string, role: string}[]>([]);

  const addInvite = () => {
    if (email && role) {
      setInvites([...invites, { email, role }]);
      setEmail('');
    }
  };

  const handleSkip = () => {
    navigation.navigate('DashboardTour');
  };

  const handleContinue = () => {
    navigation.navigate('DashboardTour');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Invite Staff Members</Text>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.benefitsCard}>
        <Icon name="group" size={32} color="#007AFF" style={styles.benefitIcon} />
        <Text style={styles.benefitTitle}>Why invite staff?</Text>
        <Text style={styles.benefitText}>
          Adding teachers and principals enhances parent-teacher communication, 
          streamlines announcements, and improves overall engagement.
        </Text>
      </View>
      
      <View style={styles.formContainer}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter staff email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Role</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, role === 'teacher' && styles.roleButtonActive]}
              onPress={() => setRole('teacher')}
            >
              <Text style={[styles.roleText, role === 'teacher' && styles.roleTextActive]}>Teacher</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.roleButton, role === 'principal' && styles.roleButtonActive]}
              onPress={() => setRole('principal')}
            >
              <Text style={[styles.roleText, role === 'principal' && styles.roleTextActive]}>Principal</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.roleButton, role === 'other' && styles.roleButtonActive]}
              onPress={() => setRole('other')}
            >
              <Text style={[styles.roleText, role === 'other' && styles.roleTextActive]}>Other Staff</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity style={styles.addButton} onPress={addInvite}>
          <Icon name="add" size={24} color="#007AFF" />
          <Text style={styles.addButtonText}>Add Staff Member</Text>
        </TouchableOpacity>
      </View>
      
      {invites.length > 0 && (
        <View style={styles.invitesContainer}>
          <Text style={styles.invitesTitle}>Invites to Send ({invites.length})</Text>
          {invites.map((invite, index) => (
            <View key={index} style={styles.inviteItem}>
              <Text style={styles.inviteEmail}>{invite.email}</Text>
              <Text style={styles.inviteRole}>{invite.role}</Text>
            </View>
          ))}
        </View>
      )}
      
      <TouchableOpacity style={styles.primaryButton} onPress={handleContinue}>
        <Text style={styles.buttonText}>Send Invites & Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  skipText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
  benefitsCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  benefitIcon: {
    marginBottom: 12,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    color: '#1C1C1E',
    lineHeight: 20,
  },
  formContainer: {
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#1C1C1E',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  roleButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  roleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  roleTextActive: {
    color: '#FFFFFF',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  addButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  invitesContainer: {
    marginBottom: 24,
  },
  invitesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  inviteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  inviteEmail: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  inviteRole: {
    fontSize: 14,
    color: '#8E8E93',
    textTransform: 'capitalize',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default InviteStaffScreen;
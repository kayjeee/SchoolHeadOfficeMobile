// screens/admin/onboarding/CreateAdminMembersScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AdminOnboardingStackParamList } from '../../navigation/AdminOnboardingNavigator';
import Icon from 'react-native-vector-icons/MaterialIcons';

type CreateAdminMembersScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, 'CreateAdminMembers'>;
};

type AdminMember = {
  id: string;
  email: string;
  name: string;
};

const CreateAdminMembersScreen: React.FC<CreateAdminMembersScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [admins, setAdmins] = useState<AdminMember[]>([
    { id: '1', email: 'your-email@school.edu', name: 'You (Primary Admin)' }
  ]);
  const [isValid, setIsValid] = useState(true);

  const validateInputs = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = emailRegex.test(email) && name.trim().length > 0;
    setIsValid(valid);
    return valid;
  };

  const addAdmin = () => {
    if (validateInputs()) {
      const newAdmin: AdminMember = {
        id: Date.now().toString(),
        email,
        name
      };
      setAdmins([...admins, newAdmin]);
      setEmail('');
      setName('');
      setIsValid(true);
    }
  };

  const removeAdmin = (id: string) => {
    setAdmins(admins.filter(admin => admin.id !== id));
  };

  const handleContinue = () => {
    navigation.navigate('InviteStaff');
  };

  const renderAdminItem = ({ item }: { item: AdminMember }) => (
    <View style={styles.adminItem}>
      <View>
        <Text style={styles.adminName}>{item.name}</Text>
        <Text style={styles.adminEmail}>{item.email}</Text>
      </View>
      {item.id !== '1' && (
        <TouchableOpacity onPress={() => removeAdmin(item.id)}>
          <Icon name="close" size={24} color="#FF3B30" />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Admin Team</Text>
      
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>{admins.length}/5 admins added</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(admins.length / 5) * 100}%` }]} />
        </View>
      </View>
      
      <View style={styles.formContainer}>
        <View style={styles.inputRow}>
          <View style={[styles.inputContainer, { flex: 1, marginRight: 12 }]}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Full name"
              value={name}
              onChangeText={setName}
            />
          </View>
          
          <View style={[styles.inputContainer, { flex: 1 }]}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>
        
        {!isValid && (
          <Text style={styles.errorText}>Please enter valid name and email</Text>
        )}
        
        <TouchableOpacity style={styles.addButton} onPress={addAdmin}>
          <Icon name="add" size={24} color="#007AFF" />
          <Text style={styles.addButtonText}>Add Team Member</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={admins}
        renderItem={renderAdminItem}
        keyExtractor={item => item.id}
        style={styles.adminList}
        contentContainerStyle={styles.adminListContent}
      />
      
      <TouchableOpacity style={styles.primaryButton} onPress={handleContinue}>
        <Text style={styles.buttonText}>Continue</Text>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1C1C1E',
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressText: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  formContainer: {
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  inputContainer: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#1C1C1E',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  errorText: {
    color: '#FF3B30',
    marginBottom: 16,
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
  adminList: {
    flex: 1,
    marginBottom: 24,
  },
  adminListContent: {
    paddingBottom: 16,
  },
  adminItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  adminName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  adminEmail: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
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

export default CreateAdminMembersScreen;
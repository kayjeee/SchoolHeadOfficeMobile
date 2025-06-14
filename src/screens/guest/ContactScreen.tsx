/**
 * @component ContactScreen
 * @description Public contact screen for guest users. Displays school contact details
 * and provides a simple inquiry form.
 * @author kagiso
 * @version 1.0.0
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

export default function ContactScreen(): JSX.Element {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSend = () => {
    if (!name || !email || !message) {
      Alert.alert('Incomplete', 'Please fill in all fields.');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setName('');
      setEmail('');
      setMessage('');
      Alert.alert('Thank you!', 'Your message has been sent.');
    }, 1200);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#F8F9FA' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Icon name="mail-outline" size={48} color="#007AFF" />
          <Text style={styles.title}>Contact Us</Text>
          <Text style={styles.subtitle}>
            Have a question? Reach out and our team will get back to you!
          </Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Icon name="call-outline" size={20} color="#007AFF" style={styles.infoIcon} />
            <Text style={styles.infoText}>+27 11 123 4567</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="mail-outline" size={20} color="#007AFF" style={styles.infoIcon} />
            <Text style={styles.infoText}>info@school.edu.za</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="location-outline" size={20} color="#007AFF" style={styles.infoIcon} />
            <Text style={styles.infoText}>123 School Lane, Johannesburg, 2000</Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.formTitle}>Send us a message</Text>
          <TextInput
            style={styles.input}
            placeholder="Your Name"
            value={name}
            onChangeText={setName}
            editable={!submitting}
          />
          <TextInput
            style={styles.input}
            placeholder="Your Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!submitting}
          />
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Your Message"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            editable={!submitting}
          />
          <TouchableOpacity
            style={[styles.button, submitting && { opacity: 0.6 }]}
            onPress={handleSend}
            disabled={submitting}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>
              {submitting ? 'Sending...' : 'Send Message'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 40,
    backgroundColor: '#F8F9FA',
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#222',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginTop: 6,
  },
  infoSection: {
    marginBottom: 32,
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoIcon: {
    marginRight: 10,
  },
  infoText: {
    fontSize: 15,
    color: '#333',
  },
  formSection: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  formTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#222',
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#F2F2F7',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#222',
    marginBottom: 12,
  },
  textarea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 7,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

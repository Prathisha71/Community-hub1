import React, { useState } from 'react';
import { View, StyleSheet, Text, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PrimaryButton, PremiumCard, InputField } from '../../components';
import { getDB } from '../../database/db';
import { Feather } from '@expo/vector-icons';

export default function CheckStatus({ navigation }) {
  const [phone, setPhone] = useState('');
  const [statusResult, setStatusResult] = useState(null); // { status: 'Pending', name: 'John' }
  const [loading, setLoading] = useState(false);
  const db = getDB();

  const handleCheckStatus = async () => {
    if (!phone) {
      Alert.alert('Error', 'Please enter your registered phone number');
      return;
    }

    setLoading(true);
    setStatusResult(null);
    try {
      const result = await db.getAllAsync('SELECT * FROM Members WHERE phone = ?', [phone]);
      if (result.length > 0) {
        setStatusResult({
          status: result[0].status,
          name: result[0].fullName
        });
      } else {
        Alert.alert('Not Found', 'No application found with this phone number.');
      }
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to check status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved': return '#4CAF50';
      case 'Rejected': return '#F44336';
      case 'Suspended': return '#FF9800';
      default: return '#FFC107'; // Pending
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{flex: 1}} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
            <Text style={styles.backText}>Back to Login</Text>
          </TouchableOpacity>

          <PremiumCard style={styles.checkerCard}>
            <Text style={styles.checkerTitle}>Check Application Status</Text>
            <Text style={styles.checkerSubtitle}>Enter your registered phone number to track your approval status in real-time.</Text>
            
            <InputField 
              label="Phone Number"
              placeholder="+1 234 567 8900"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            
            <PrimaryButton 
              title={loading ? "Checking..." : "Check Status"}
              onPress={handleCheckStatus}
              disabled={loading}
              style={styles.checkBtn}
            />

            {statusResult && (
              <View style={[styles.resultBox, { borderColor: getStatusColor(statusResult.status) }]}>
                <Feather 
                  name={statusResult.status === 'Approved' ? 'check-circle' : statusResult.status === 'Rejected' ? 'x-circle' : 'clock'} 
                  size={24} 
                  color={getStatusColor(statusResult.status)} 
                />
                <View style={styles.resultTextContainer}>
                  <Text style={styles.resultName}>Hi, {statusResult.name}</Text>
                  <Text style={styles.resultStatusText}>
                    Your application is <Text style={{ color: getStatusColor(statusResult.status), fontWeight: 'bold' }}>{statusResult.status}</Text>
                  </Text>
                </View>
              </View>
            )}
          </PremiumCard>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  container: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: SPACING.sm,
    fontWeight: '500',
  },
  checkerCard: {
    padding: SPACING.xl,
  },
  checkerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  checkerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  checkBtn: {
    marginTop: SPACING.md,
  },
  resultBox: {
    marginTop: SPACING.xl,
    padding: SPACING.md,
    borderWidth: 2,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  resultTextContainer: {
    marginLeft: SPACING.md,
  },
  resultName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  resultStatusText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  }
});

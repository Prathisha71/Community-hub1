import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { InputField, PrimaryButton } from '../../../components';
import { getDB } from '../../../database/db';

export default function ScanQR({ route, navigation }) {
  const { eventId } = route.params;
  const db = getDB();
  
  // Since we are simulating QR scanning on the web without a camera library,
  // we will manually input the Member ID that would have been extracted from the QR code.
  const [memberId, setMemberId] = useState('');
  const [scanning, setScanning] = useState(false);

  const handleSimulateScan = async () => {
    if (!memberId) {
      Alert.alert('Error', 'Please enter a valid Member ID');
      return;
    }
    setScanning(true);
    
    try {
      // Check if member is registered
      const reg = await db.getAllAsync(`SELECT * FROM EventRegistrations WHERE eventId = ? AND memberId = ?`, [eventId, memberId]);
      if (reg.length === 0) {
        Alert.alert('Scan Failed', 'This member is not registered for this event.');
        setScanning(false);
        return;
      }
      
      // Update attendance to Present
      await db.runAsync(`INSERT INTO Attendance (eventId, memberId, status) VALUES (?, ?, ?)`, [eventId, memberId, 'Present']);
      
      Alert.alert('Success', `Member ID ${memberId} checked in successfully!`, [
        { text: 'OK', onPress: () => setMemberId('') }
      ]);
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to process check-in');
    } finally {
      setScanning(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="x" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Check-in</Text>
        <View style={{width: 28}} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.cameraPlaceholder}>
          <Feather name="camera" size={64} color={COLORS.primary} style={{opacity: 0.5}} />
          <Text style={styles.cameraText}>Camera is turned off in mock environment</Text>
          <View style={styles.scanFrame} />
        </View>

        <View style={styles.simulator}>
          <Text style={styles.simTitle}>Simulate QR Scan</Text>
          <Text style={styles.simDesc}>Enter the Member ID shown on the user's Event Pass to simulate a successful QR scan.</Text>
          
          <InputField 
            label="Member ID" 
            placeholder="e.g. 1" 
            value={memberId} 
            onChangeText={setMemberId}
            keyboardType="numeric"
          />
          
          <PrimaryButton 
            title={scanning ? "Processing..." : "Simulate Check-in"} 
            onPress={handleSimulateScan}
            disabled={scanning}
            style={{marginTop: SPACING.md}}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    backgroundColor: '#000'
  },
  backBtn: { padding: SPACING.xs },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  content: { flex: 1, padding: SPACING.xl, alignItems: 'center' },
  cameraPlaceholder: { width: '100%', height: 300, backgroundColor: '#222', borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.xl * 2, position: 'relative' },
  cameraText: { color: 'rgba(255,255,255,0.5)', marginTop: 16, textAlign: 'center', paddingHorizontal: 40 },
  scanFrame: { position: 'absolute', width: 200, height: 200, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 20 },
  simulator: { width: '100%', backgroundColor: '#FFF', padding: SPACING.xl, borderRadius: BORDER_RADIUS.md },
  simTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  simDesc: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.md, lineHeight: 20 }
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme/theme';
import { getDB } from '../database/db';

export const QRScannerModal = ({ visible, onClose, currentEvent, onAttendanceRecorded }) => {
  const db = getDB();
  const [scanInput, setScanInput] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);
  const [statusType, setStatusType] = useState(null); // 'success' | 'error' | 'warning'

  const handleVerifyScan = async (scannedString) => {
    const rawData = scannedString || scanInput;
    if (!rawData || !rawData.trim()) {
      setStatusMessage('Please enter or scan a valid QR token payload.');
      setStatusType('error');
      return;
    }

    try {
      let parsed = null;
      try {
        parsed = JSON.parse(rawData);
      } catch (err) {
        // Fallback token format: EVT-{eventId}-REG-{registrationId}-{token}
        if (rawData.startsWith('EVT-')) {
          const parts = rawData.split('-');
          parsed = { eventId: parseInt(parts[1]), registrationId: parseInt(parts[3]), qrToken: rawData };
        } else {
          parsed = { qrToken: rawData };
        }
      }

      // 1. Check Event ID match
      if (parsed.eventId && parseInt(parsed.eventId) !== parseInt(currentEvent.id)) {
        setStatusMessage('Invalid Event QR Code.');
        setStatusType('error');
        return;
      }

      // 2. Query Registration record
      let regRecord = null;
      if (parsed.registrationId) {
        const regs = await db.getAllAsync('SELECT * FROM EventRegistrations WHERE id = ?', [parsed.registrationId]);
        if (regs.length > 0) regRecord = regs[0];
      }
      if (!regRecord && parsed.qrToken) {
        const regs = await db.getAllAsync('SELECT * FROM EventRegistrations WHERE qrToken = ?', [parsed.qrToken]);
        if (regs.length > 0) regRecord = regs[0];
      }

      if (!regRecord) {
        setStatusMessage('Invalid Event QR Code.');
        setStatusType('error');
        return;
      }

      // 3. Check if registration is cancelled
      if (regRecord.status === 'Cancelled') {
        setStatusMessage('Registration Cancelled.');
        setStatusType('error');
        return;
      }

      // 4. Check if event is expired (date passed)
      if (currentEvent && currentEvent.date) {
        const eventDate = new Date(currentEvent.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (eventDate < today) {
          setStatusMessage('QR Code Expired.');
          setStatusType('error');
          return;
        }
      }

      // 5. Check if attendance already recorded
      const existingAtt = await db.getAllAsync(
        'SELECT * FROM Attendance WHERE eventId = ? AND memberId = ?',
        [currentEvent.id, regRecord.memberId]
      );

      if (existingAtt.length > 0 && existingAtt[0].status === 'Present') {
        setStatusMessage('Attendance already recorded.');
        setStatusType('warning');
        return;
      }

      // 6. Record Attendance as Present
      await db.runAsync(
        'INSERT INTO Attendance (eventId, memberId, status) VALUES (?, ?, ?)',
        [currentEvent.id, regRecord.memberId, 'Present']
      );

      // Create notification
      await db.runAsync(
        'INSERT INTO Notifications (title, message) VALUES (?, ?)',
        ['Attendance Recorded', `Attendance marked as Present for event ${currentEvent.title}`]
      );

      setStatusMessage('Attendance Recorded: Present!');
      setStatusType('success');
      setScanInput('');

      if (onAttendanceRecorded) onAttendanceRecorded();

    } catch (e) {
      console.error(e);
      setStatusMessage('Failed to verify QR Code.');
      setStatusType('error');
    }
  };

  const handleReset = () => {
    setScanInput('');
    setStatusMessage(null);
    setStatusType(null);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Feather name="camera" size={22} color={COLORS.primary} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>Scan Event Attendance</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <Text style={styles.eventName}>{currentEvent?.title}</Text>
            <Text style={styles.subText}>Scan attendee QR Code payload or enter token manually:</Text>

            {statusMessage && (
              <View style={[
                styles.statusBox,
                statusType === 'success' && styles.statusSuccess,
                statusType === 'error' && styles.statusError,
                statusType === 'warning' && styles.statusWarning,
              ]}>
                <Feather 
                  name={statusType === 'success' ? 'check-circle' : statusType === 'warning' ? 'alert-triangle' : 'x-circle'} 
                  size={20} 
                  color={statusType === 'success' ? '#2E7D32' : statusType === 'warning' ? '#E65100' : '#C62828'} 
                />
                <Text style={[
                  styles.statusText,
                  statusType === 'success' && { color: '#2E7D32' },
                  statusType === 'error' && { color: '#C62828' },
                  statusType === 'warning' && { color: '#E65100' },
                ]}>
                  {statusMessage}
                </Text>
              </View>
            )}

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Scan / paste QR Token JSON..."
                value={scanInput}
                onChangeText={setScanInput}
                placeholderTextColor={COLORS.textSecondary}
              />
              <TouchableOpacity style={styles.scanBtn} onPress={() => handleVerifyScan(scanInput)}>
                <Feather name="check" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.clearBtn} onPress={handleReset}>
              <Text style={styles.clearBtnText}>Reset / Clear Scanner</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  container: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.xl,
    width: '100%',
    maxWidth: 440,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  closeBtn: { padding: 4 },
  body: { padding: SPACING.xl },
  eventName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  subText: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    gap: 8,
  },
  statusSuccess: { backgroundColor: '#E8F5E9', borderWidth: 1, borderColor: '#A5D6A7' },
  statusError: { backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#FFCDD2' },
  statusWarning: { backgroundColor: '#FFF3E0', borderWidth: 1, borderColor: '#FFE0B2' },
  statusText: { fontSize: 14, fontWeight: 'bold', flex: 1 },
  inputRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    outlineStyle: Platform.OS === 'web' ? 'none' : undefined,
  },
  scanBtn: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearBtn: { alignItems: 'center', paddingVertical: SPACING.sm },
  clearBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
});

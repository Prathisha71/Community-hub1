import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../theme/theme';
import PrimaryButton from './PrimaryButton';
import { getDB } from '../database/db';
import { useAuth } from '../context/AuthContext';

export default function ReportModal({ visible, onClose, contentType, contentId }) {
  const { user } = useAuth();
  const db = getDB();
  const [reason, setReason] = useState('Spam');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reasons = ['Spam', 'Abuse', 'Fake Information', 'Other'];

  const handleSubmit = async () => {
    if (!reason) {
      Alert.alert('Error', 'Please select a reason for reporting.');
      return;
    }
    setSubmitting(true);
    try {
      await db.runAsync(
        `INSERT INTO Reports (contentType, contentId, reporterId, reason, notes) VALUES (?, ?, ?, ?, ?)`,
        [contentType, contentId, user.id, reason, notes]
      );
      Alert.alert('Success', 'Report submitted successfully. Administrators will review it shortly.');
      onClose();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Report Content</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.subtitle}>Why are you reporting this {contentType.toLowerCase()}?</Text>
          
          <View style={styles.reasonsGrid}>
            {reasons.map(r => (
              <TouchableOpacity 
                key={r} 
                style={[styles.reasonChip, reason === r && styles.activeReasonChip]}
                onPress={() => setReason(r)}
              >
                <Text style={[styles.reasonText, reason === r && styles.activeReasonText]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.label}>Additional Notes (Optional)</Text>
          <TextInput
            style={styles.input}
            multiline
            numberOfLines={4}
            placeholder="Provide more context..."
            value={notes}
            onChangeText={setNotes}
          />
          
          <PrimaryButton 
            title={submitting ? "Submitting..." : "Submit Report"} 
            onPress={handleSubmit} 
            disabled={submitting}
            style={styles.submitBtn} 
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { width: '90%', maxWidth: 400, backgroundColor: '#FFF', borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  closeBtn: { padding: 4 },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  reasonsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  reasonChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F0F4FF', borderWidth: 1, borderColor: COLORS.border },
  activeReasonChip: { backgroundColor: COLORS.error, borderColor: COLORS.error },
  reasonText: { color: COLORS.textSecondary, fontWeight: '600' },
  activeReasonText: { color: '#FFF' },
  label: { fontSize: 14, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.md, padding: SPACING.sm, fontSize: 16, minHeight: 100, textAlignVertical: 'top', marginBottom: SPACING.xl },
  submitBtn: { backgroundColor: COLORS.error }
});

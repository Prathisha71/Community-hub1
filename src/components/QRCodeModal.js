import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme/theme';

export const QRCodeModal = ({ visible, onClose, qrData, eventTitle, registrationId }) => {
  if (!qrData) return null;

  // Render QR Code using high-definition QR generator API with inline fallback
  const qrString = typeof qrData === 'object' ? JSON.stringify(qrData) : String(qrData);
  const encodedData = encodeURIComponent(qrString);
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodedData}&color=007BFF&bgcolor=FFFFFF`;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Feather name="maximize" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>My Event QR Code</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <Text style={styles.eventTitle} numberOfLines={2}>{eventTitle}</Text>
            <Text style={styles.regBadge}>Registration ID: #{registrationId || 'ACTIVE'}</Text>

            <View style={styles.qrCard}>
              <Image 
                source={{ uri: qrImageUrl }} 
                style={styles.qrImage} 
                resizeMode="contain" 
              />
            </View>

            <Text style={styles.infoText}>
              Present this QR Code at the event venue to scan and record your attendance.
            </Text>

            <View style={styles.tokenBox}>
              <Text style={styles.tokenLabel}>VERIFICATION TOKEN</Text>
              <Text style={styles.tokenValue}>{qrData.qrToken || qrData.token || 'EVT-VALID-PASS'}</Text>
            </View>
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
    maxWidth: 420,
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
  body: { padding: SPACING.xl, alignItems: 'center' },
  eventTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, textAlign: 'center', marginBottom: 6 },
  regBadge: { fontSize: 13, color: COLORS.primary, fontWeight: '700', backgroundColor: '#E3F2FD', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: SPACING.lg },
  qrCard: {
    width: 240,
    height: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
    ...SHADOWS.light,
  },
  qrImage: { width: 210, height: 210 },
  infoText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18, marginBottom: SPACING.lg },
  tokenBox: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 8, alignItems: 'center', width: '100%' },
  tokenLabel: { fontSize: 10, fontWeight: 'bold', color: COLORS.textSecondary, letterSpacing: 1 },
  tokenValue: { fontSize: 14, fontWeight: '800', color: COLORS.text, marginTop: 2 }
});

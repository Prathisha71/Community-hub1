import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard } from '../../../components';
import { useAuth } from '../../../context/AuthContext';

export default function EventQRCode({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="x" size={28} color={COLORS.text} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title}>Your Event Pass</Text>
        <Text style={styles.subtitle}>Present this QR code to the administrator at the venue for quick check-in.</Text>
        
        <PremiumCard style={styles.qrCard}>
          <View style={styles.qrPlaceholder}>
            <Feather name="maximize" size={120} color={COLORS.primary} style={{opacity: 0.8}} />
            <Text style={styles.qrText}>SCAN ME</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>{user.fullName}</Text>
            <Text style={styles.memberId}>Member ID: {user.id} | Event ID: {id}</Text>
          </View>
        </PremiumCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  header: {
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.sm,
    alignItems: 'flex-end'
  },
  backBtn: { padding: SPACING.xs, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
  content: { flex: 1, padding: SPACING.xl, alignItems: 'center', paddingTop: SPACING.xl * 2 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#FFF', marginBottom: SPACING.sm },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: SPACING.xl * 2, lineHeight: 24 },
  qrCard: { width: '100%', padding: SPACING.xl, alignItems: 'center', backgroundColor: '#FFF' },
  qrPlaceholder: { width: 240, height: 240, backgroundColor: '#F0F4FF', borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg },
  qrText: { marginTop: 16, fontWeight: 'bold', color: COLORS.primary, letterSpacing: 2 },
  divider: { height: 1, backgroundColor: COLORS.border, width: '100%', borderStyle: 'dashed', marginBottom: SPACING.lg },
  memberInfo: { alignItems: 'center' },
  memberName: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  memberId: { fontSize: 14, color: COLORS.textSecondary }
});

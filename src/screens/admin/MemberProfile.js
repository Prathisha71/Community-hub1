import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard } from '../../components';
import { getDB } from '../../database/db';

export default function MemberProfile({ route, navigation }) {
  const { id } = route.params;
  const [member, setMember] = useState(null);
  const db = getDB();

  const loadMember = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT m.*, c.name as communityName 
        FROM Members m 
        LEFT JOIN Communities c ON m.communityId = c.id 
        WHERE m.id = ?
      `, [id]);
      if (result.length > 0) {
        setMember(result[0]);
      } else {
        if (Platform.OS === 'web') {
          alert('Member not found');
        } else {
          Alert.alert('Error', 'Member not found');
        }
        navigation.goBack();
      }
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadMember();
  }, [id]);

  const handleRemove = async () => {
    const doDelete = async () => {
      try {
        await db.runAsync('DELETE FROM Members WHERE id = ?', [id]);
        navigation.goBack();
      } catch(e) {
        console.error('Failed to remove member:', e);
        if (Platform.OS === 'web') {
          alert('Failed to remove member');
        } else {
          Alert.alert('Error', 'Failed to remove member');
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to permanently remove this member from the database?');
      if (confirmed) {
        await doDelete();
      }
    } else {
      Alert.alert('Remove Member', 'Are you sure you want to permanently remove this member from the database?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  if (!member) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Member Profile</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.profileHeaderCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{member.fullName ? member.fullName.charAt(0).toUpperCase() : 'M'}</Text>
            </View>
            <View style={[styles.statusBadge, styles.statusActive]}>
              <Text style={[styles.statusText, styles.statusTextActive]}>
                {member.status}
              </Text>
            </View>
          </View>
          <Text style={styles.name}>{member.fullName}</Text>
          <Text style={styles.company}>{member.companyName || 'No Company Associated'}</Text>
          <Text style={styles.community}>{member.communityName || 'Not Assigned to a Community'}</Text>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Contact Information</Text>
        <PremiumCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Feather name="phone" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Phone Number</Text>
              <Text style={styles.value}>{member.phone}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Feather name="link" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Reference Contact</Text>
              <Text style={styles.value}>{member.referencePhone || 'None provided'}</Text>
            </View>
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Account Details</Text>
        <PremiumCard style={styles.infoCard}>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <View style={styles.infoIcon}>
              <Feather name="calendar" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Member Since</Text>
              <Text style={styles.value}>{member.createdAt ? new Date(member.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</Text>
            </View>
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Administrative Actions</Text>
        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.btnDanger]} 
            onPress={handleRemove}
          >
            <Feather name="trash-2" size={20} color="#FFF" />
            <Text style={[styles.actionBtnText, {color: '#FFF'}]}>Delete Permanently</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl * 1.5,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  scroll: { 
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 3,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  profileHeaderCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    paddingTop: SPACING.xl * 1.5,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.xl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.lg,
  },
  avatar: {
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    backgroundColor: COLORS.primary,
    justifyContent: 'center', 
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: '#FFF' },
  statusBadge: {
    position: 'absolute',
    bottom: -5,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 2,
    borderColor: COLORS.card,
    ...SHADOWS.small,
  },
  statusActive: { backgroundColor: '#4CAF50' },
  statusSuspended: { backgroundColor: '#F44336' },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  statusTextActive: { color: '#FFF' },
  statusTextSuspended: { color: '#FFF' },
  name: { fontSize: 26, fontWeight: 'bold', color: COLORS.text, marginBottom: 6, textAlign: 'center' },
  company: { fontSize: 16, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 4, textAlign: 'center' },
  community: { fontSize: 14, color: COLORS.primary, fontWeight: '500', textAlign: 'center' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    padding: 0,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  infoTextContainer: {
    flex: 1,
  },
  label: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500', marginBottom: 2 },
  value: { fontSize: 16, color: COLORS.text, fontWeight: '600' },
  actionSection: { marginTop: SPACING.md, gap: SPACING.md },
  actionBtn: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: BORDER_RADIUS.lg,
    gap: 8,
  },
  btnWarning: {
    backgroundColor: '#FFEBEE',
  },
  btnDanger: {
    backgroundColor: '#F44336',
  },
  btnPrimary: {
    backgroundColor: COLORS.primary,
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
  }
});

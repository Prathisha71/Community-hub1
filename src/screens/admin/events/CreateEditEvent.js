import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { InputField, PrimaryButton, LoadingScreen } from '../../../components';
import { getDB } from '../../../database/db';
import { useAuth } from '../../../context/AuthContext';

export default function CreateEditEvent({ route, navigation }) {
  const { id } = route.params || {};
  const { user } = useAuth();
  const db = getDB();
  const isEdit = !!id;
  const targetCommunityId = route.params?.communityId || user?.communityId || 1;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    title: '', description: '', banner: '', date: '', startTime: '', endTime: '', 
    venue: '', meetingType: 'Offline', meetingLink: '', maxParticipants: '',
    registrationDeadline: '', speakerName: '', speakerDesignation: '',
    dressCode: '', notes: '', status: 'Published'
  });

  useEffect(() => {
    if (isEdit) {
      db.getAllAsync(`SELECT * FROM Events WHERE id = ?`, [id]).then(res => {
        if (res.length > 0) {
          const e = res[0];
          setForm({
            title: e.title, description: e.description, banner: e.banner || '', date: e.date,
            startTime: e.startTime, endTime: e.endTime, venue: e.venue || '',
            meetingType: e.meetingType, meetingLink: e.meetingLink || '',
            maxParticipants: e.maxParticipants ? e.maxParticipants.toString() : '',
            registrationDeadline: e.registrationDeadline, speakerName: e.speakerName || '',
            speakerDesignation: e.speakerDesignation || '', dressCode: e.dressCode || '',
            notes: e.notes || '', status: e.status
          });
        }
        setLoading(false);
      });
    }
  }, [id]);

  const handleSave = async () => {
    if (!form.title || !form.date || !form.startTime || !form.endTime) {
      if (Platform.OS === 'web') alert('Please fill required fields (Title, Date, Start Time, End Time)');
      else Alert.alert('Error', 'Please fill required fields (Title, Date, Start Time, End Time)');
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await db.runAsync(
          `UPDATE Events SET title=?, description=?, banner=?, venue=?, date=?, startTime=?, endTime=?, speakerName=?, speakerDesignation=?, speakerPhoto=?, maxParticipants=?, registrationDeadline=?, meetingType=?, meetingLink=?, dressCode=?, notes=?, status=? WHERE id=?`,
          [form.title, form.description, form.banner, form.venue, form.date, form.startTime, form.endTime, form.speakerName, form.speakerDesignation, null, form.maxParticipants ? parseInt(form.maxParticipants) : null, form.registrationDeadline || form.date, form.meetingType, form.meetingLink, form.dressCode, form.notes, form.status, id]
        );
      } else {
        await db.runAsync(
          `INSERT INTO Events (communityId, adminId, title, description, banner, venue, date, startTime, endTime, speakerName, speakerDesignation, speakerPhoto, maxParticipants, registrationDeadline, meetingType, meetingLink, dressCode, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [targetCommunityId, user.id, form.title, form.description, form.banner, form.venue, form.date, form.startTime, form.endTime, form.speakerName, form.speakerDesignation, null, form.maxParticipants ? parseInt(form.maxParticipants) : null, form.registrationDeadline || form.date, form.meetingType, form.meetingLink, form.dressCode, form.notes, form.status]
        );
      }
      navigation.goBack();
    } catch(e) {
      console.error(e);
      if (Platform.OS === 'web') alert('Failed to save event');
      else Alert.alert('Error', 'Failed to save event');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEdit ? 'Edit Event' : 'Create Event'}</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Basic Info</Text>
        <InputField label="Event Title *" value={form.title} onChangeText={t => setForm({...form, title: t})} placeholder="Annual Meetup" />
        <InputField label="Description" value={form.description} onChangeText={t => setForm({...form, description: t})} placeholder="About the event..." multiline />
        <InputField label="Event Banner Image URL" value={form.banner} onChangeText={t => setForm({...form, banner: t})} placeholder="https://images.unsplash.com/photo-..." />
        
        <Text style={styles.sectionTitle}>Schedule</Text>
        <InputField label="Date (YYYY-MM-DD) *" value={form.date} onChangeText={t => setForm({...form, date: t})} placeholder="2024-12-01" />
        <View style={styles.row}>
          <View style={styles.flex1}><InputField label="Start Time *" value={form.startTime} onChangeText={t => setForm({...form, startTime: t})} placeholder="10:00 AM" /></View>
          <View style={styles.flex1}><InputField label="End Time *" value={form.endTime} onChangeText={t => setForm({...form, endTime: t})} placeholder="02:00 PM" /></View>
        </View>

        <Text style={styles.sectionTitle}>Location & Type</Text>
        <View style={styles.meetingTypeTabs}>
          {['Offline', 'Google Meet', 'Zoom', 'Microsoft Teams'].map(type => (
            <TouchableOpacity key={type} style={[styles.typeTab, form.meetingType === type && styles.activeTypeTab]} onPress={() => setForm({...form, meetingType: type})}>
              <Text style={[styles.typeTabText, form.meetingType === type && styles.activeTypeTabText]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        {form.meetingType === 'Offline' ? (
          <InputField label="Venue" value={form.venue} onChangeText={t => setForm({...form, venue: t})} placeholder="123 Main St" />
        ) : (
          <InputField label="Meeting Link" value={form.meetingLink} onChangeText={t => setForm({...form, meetingLink: t})} placeholder="https://..." />
        )}

        <Text style={styles.sectionTitle}>Registration Details</Text>
        <View style={styles.row}>
          <View style={styles.flex1}><InputField label="Max Participants" value={form.maxParticipants} onChangeText={t => setForm({...form, maxParticipants: t})} placeholder="Unlimited" keyboardType="numeric" /></View>
          <View style={styles.flex1}><InputField label="Deadline (YYYY-MM-DD)" value={form.registrationDeadline} onChangeText={t => setForm({...form, registrationDeadline: t})} placeholder="Same as event" /></View>
        </View>

        <Text style={styles.sectionTitle}>Speaker Information (Optional)</Text>
        <InputField label="Speaker Name" value={form.speakerName} onChangeText={t => setForm({...form, speakerName: t})} />
        <InputField label="Speaker Designation" value={form.speakerDesignation} onChangeText={t => setForm({...form, speakerDesignation: t})} />

        <Text style={styles.sectionTitle}>Additional Settings</Text>
        <InputField label="Dress Code" value={form.dressCode} onChangeText={t => setForm({...form, dressCode: t})} />
        <InputField label="Notes" value={form.notes} onChangeText={t => setForm({...form, notes: t})} multiline />

        <Text style={styles.sectionTitle}>Status</Text>
        <View style={styles.meetingTypeTabs}>
          {['Draft', 'Published', 'Cancelled'].map(s => (
            <TouchableOpacity key={s} style={[styles.typeTab, form.status === s && styles.activeTypeTab]} onPress={() => setForm({...form, status: s})}>
              <Text style={[styles.typeTabText, form.status === s && styles.activeTypeTabText]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.spacer} />
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton title={saving ? "Saving..." : "Save Event"} onPress={handleSave} disabled={saving} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  scroll: { padding: SPACING.lg },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary, marginTop: SPACING.md, marginBottom: SPACING.sm },
  row: { flexDirection: 'row', gap: SPACING.md },
  flex1: { flex: 1 },
  meetingTypeTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  typeTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  activeTypeTab: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeTabText: { color: COLORS.textSecondary, fontWeight: '600' },
  activeTypeTabText: { color: '#FFF' },
  spacer: { height: 40 },
  footer: { padding: SPACING.lg, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.card }
});

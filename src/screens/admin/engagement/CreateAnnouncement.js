import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, PrimaryButton, InputField } from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { getDB } from '../../../database/db';

export default function CreateAnnouncement({ route, navigation }) {
  const { communityId } = route.params;
  const { user } = useAuth();
  const db = getDB();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [saving, setSaving] = useState(false);

  const priorities = ['Normal', 'High'];

  const handlePost = async () => {
    if (!title || !description) {
      Alert.alert('Required Fields Missing', 'Please provide a title and description.');
      return;
    }
    
    setSaving(true);
    try {
      await db.runAsync(
        `INSERT INTO Announcements (communityId, adminId, title, description, image, priority) VALUES (?, ?, ?, ?, ?, ?)`,
        [communityId, user.id, title, description, null, priority]
      );
      
      await db.runAsync(
        `INSERT INTO Notifications (title, message) VALUES (?, ?)`,
        [`New Announcement`, title]
      );

      navigation.goBack();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to create announcement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="x" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Announcement</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.card}>
          <InputField 
            label="Announcement Title *" 
            placeholder="E.g., System Maintenance Scheduled" 
            value={title} 
            onChangeText={setTitle} 
          />
          
          <View style={styles.categoryWrapper}>
            <Text style={styles.label}>Priority Level *</Text>
            <View style={styles.categoryList}>
              {priorities.map(lvl => (
                <TouchableOpacity 
                  key={lvl} 
                  style={[
                    styles.categoryOption, 
                    priority === lvl && styles.categoryOptionSelected,
                    priority === 'High' && lvl === 'High' && { backgroundColor: '#D32F2F', borderColor: '#D32F2F' }
                  ]}
                  onPress={() => setPriority(lvl)}
                >
                  <Text style={[styles.categoryOptionText, priority === lvl && styles.categoryOptionTextSelected]}>{lvl}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <InputField 
            label="Description *" 
            placeholder="Write the full announcement..." 
            value={description} 
            onChangeText={setDescription}
            multiline 
            numberOfLines={6}
          />
        </PremiumCard>

        <PrimaryButton 
          title={saving ? "Publishing..." : "Publish Announcement"} 
          onPress={handlePost} 
          disabled={saving} 
          style={{marginTop: SPACING.xl}} 
        />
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
    alignSelf: 'center'
  },
  card: { padding: SPACING.lg, marginTop: SPACING.md },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  categoryWrapper: { marginTop: SPACING.sm, marginBottom: SPACING.lg },
  categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  categoryOption: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: BORDER_RADIUS.round, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  categoryOptionSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryOptionText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  categoryOptionTextSelected: { color: '#FFF', fontWeight: 'bold' }
});

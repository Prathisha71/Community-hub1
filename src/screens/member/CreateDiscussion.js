import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, InputField } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function CreateDiscussion({ navigation }) {
  const { user } = useAuth();
  const db = getDB();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General Discussion');
  const [saving, setSaving] = useState(false);

  const categories = [
    'General Discussion', 'Business Opportunities', 'Technology', 
    'Marketing', 'Finance', 'Networking'
  ];

  const handlePost = async () => {
    if (!title || !description) {
      if (Platform.OS === 'web') alert('Please provide a title and description.');
      else Alert.alert('Required Fields Missing', 'Please provide a title and description.');
      return;
    }
    
    setSaving(true);
    try {
      await db.runAsync(
        `INSERT INTO Discussions (communityId, authorId, title, category, description) VALUES (?, ?, ?, ?, ?)`,
        [user.communityId, user.id, title, category, description]
      );
      
      // Also generate a notification for the community
      await db.runAsync(
        `INSERT INTO Notifications (title, message) VALUES (?, ?)`,
        [`New Discussion in your Community`, `${user.fullName} posted: ${title}`]
      );

      navigation.goBack();
    } catch(e) {
      console.error(e);
      if (Platform.OS === 'web') alert('Failed to create discussion');
      else Alert.alert('Error', 'Failed to create discussion');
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
        <Text style={styles.title}>New Discussion</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.card}>
          <InputField 
            label="Discussion Title *" 
            placeholder="What do you want to talk about?" 
            value={title} 
            onChangeText={setTitle} 
          />
          
          <View style={styles.categoryWrapper}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.categoryList}>
              {categories.map(cat => (
                <TouchableOpacity 
                  key={cat} 
                  style={[styles.categoryOption, category === cat && styles.categoryOptionSelected]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.categoryOptionText, category === cat && styles.categoryOptionTextSelected]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <InputField 
            label="Description *" 
            placeholder="Share the details..." 
            value={description} 
            onChangeText={setDescription}
            multiline 
            numberOfLines={6}
          />
        </PremiumCard>

        <PrimaryButton 
          title={saving ? "Posting..." : "Post Discussion"} 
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
  card: {
    padding: SPACING.lg,
    marginTop: SPACING.md,
  },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  categoryWrapper: { marginTop: SPACING.sm, marginBottom: SPACING.lg },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  categoryOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryOptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  categoryOptionTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});

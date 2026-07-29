import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, EmptyState } from '../../../components';
import { getDB } from '../../../database/db';

export default function AdminAnnouncementsList({ route, navigation }) {
  const { communityId } = route.params;
  const db = getDB();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAnnouncements = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT * FROM Announcements 
        WHERE communityId = ? 
        ORDER BY createdAt DESC
      `, [communityId]);
      
      setAnnouncements(result);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAnnouncements();
    });
    return unsubscribe;
  }, [navigation]);

  const deleteAnnouncement = (id) => {
    const doDelete = async () => {
      try {
        await db.runAsync(`DELETE FROM Announcements WHERE id = ?`, [id]);
        loadAnnouncements();
      } catch(e) { console.error(e); }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this announcement?')) doDelete();
    } else {
      Alert.alert('Delete Announcement', 'Are you sure you want to delete this announcement?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  const renderAnnouncement = ({ item }) => (
    <PremiumCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.badgeRow}>
          <View style={[styles.priorityBadge, item.priority === 'High' ? styles.priorityHigh : styles.priorityNormal]}>
            <Feather name={item.priority === 'High' ? "alert-circle" : "info"} size={14} color={item.priority === 'High' ? '#D32F2F' : COLORS.primary} style={{marginRight: 4}} />
            <Text style={[styles.priorityText, item.priority === 'High' && {color: '#D32F2F'}]}>
              {item.priority || 'Announcement'}
            </Text>
          </View>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          <TouchableOpacity onPress={() => deleteAnnouncement(item.id)}>
            <Feather name="trash-2" size={18} color="#E53935" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
    </PremiumCard>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Announcements</Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreateAnnouncement', { communityId })}>
          <Feather name="plus" size={20} color="#FFF" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={announcements}
        keyExtractor={(item, index) => (item?.id ? item.id.toString() : index.toString())}
        renderItem={renderAnnouncement}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="bell" 
            title="No Announcements" 
            message="You haven't posted any announcements here yet." 
          />
        }
      />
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  newBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
    alignItems: 'center',
  },
  newBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 4 },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.lg, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  badgeRow: { flexDirection: 'row' },
  priorityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  priorityNormal: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  priorityHigh: { backgroundColor: '#FFEBEE' },
  priorityText: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary },
  date: { fontSize: 12, color: COLORS.textSecondary },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  description: { fontSize: 15, color: COLORS.text, lineHeight: 24 }
});

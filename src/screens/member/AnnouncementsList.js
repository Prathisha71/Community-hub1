import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function AnnouncementsList({ navigation }) {
  const { user } = useAuth();
  const db = getDB();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAnnouncements = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT * FROM Announcements 
        WHERE communityId = ? 
        ORDER BY createdAt DESC
      `, [user.communityId]);
      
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
        <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
      
      <View style={styles.footer}>
        <Text style={styles.adminText}>Posted by Administrator</Text>
      </View>
    </PremiumCard>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Announcements</Text>
        </View>
      </View>

      <FlatList
        data={announcements}
        keyExtractor={item => item.id.toString()}
        renderItem={renderAnnouncement}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="bell" 
            title="No Announcements" 
            message="You're all caught up. There are no announcements right now." 
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl * 1.5,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.lg, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  badgeRow: { flexDirection: 'row' },
  priorityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  priorityNormal: { backgroundColor: '#E3F2FD' },
  priorityHigh: { backgroundColor: '#FFEBEE' },
  priorityText: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary },
  date: { fontSize: 12, color: COLORS.textSecondary },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  description: { fontSize: 15, color: COLORS.text, lineHeight: 24, marginBottom: SPACING.lg },
  footer: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SPACING.sm },
  adminText: { fontSize: 13, color: COLORS.textSecondary, fontStyle: 'italic' }
});

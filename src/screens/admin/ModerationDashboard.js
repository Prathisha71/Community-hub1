import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PremiumCard, EmptyState, LoadingScreen } from '../../components';
import { getDB } from '../../database/db';

export default function ModerationDashboard({ navigation }) {
  const db = getDB();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      const res = await db.getAllAsync(`SELECT * FROM Reports`);
      
      const enriched = await Promise.all(res.map(async (r) => {
        let contentPreview = 'Content deleted or unavailable';
        if (r.contentType === 'Discussion') {
          const content = await db.getAllAsync(`SELECT title FROM Discussions WHERE id = ?`, [r.contentId]);
          if (content.length > 0) contentPreview = content[0].title;
        } else if (r.contentType === 'Reply') {
          const content = await db.getAllAsync(`SELECT content FROM Replies WHERE id = ?`, [r.contentId]);
          if (content.length > 0) contentPreview = content[0].content;
        } else if (r.contentType === 'Offer') {
          const content = await db.getAllAsync(`SELECT title FROM Offers WHERE id = ?`, [r.contentId]);
          if (content.length > 0) contentPreview = content[0].title;
        }
        
        const reporter = await db.getAllAsync(`SELECT fullName FROM Members WHERE id = ?`, [r.reporterId]);
        const reporterName = reporter.length > 0 ? reporter[0].fullName : 'Unknown Member';
        
        return { ...r, contentPreview, reporterName };
      }));
      
      setReports(enriched);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadReports);
    return unsubscribe;
  }, [navigation]);

  const handleAction = (reportId, action, contentId, contentType) => {
    const actionText = action === 'delete' ? 'Delete Content & Resolve' : 'Dismiss Report';
    Alert.alert(actionText, 'Are you sure you want to take this action?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', style: action === 'delete' ? 'destructive' : 'default', onPress: async () => {
        try {
          if (action === 'delete') {
            if (contentType === 'Discussion') await db.runAsync(`DELETE FROM Discussions WHERE id = ?`, [contentId]);
            else if (contentType === 'Reply') await db.runAsync(`DELETE FROM Replies WHERE id = ?`, [contentId]);
            else if (contentType === 'Offer') await db.runAsync(`DELETE FROM Offers WHERE id = ?`, [contentId]);
            
            await db.runAsync(`UPDATE Reports SET status = 'Resolved (Deleted)' WHERE id = ?`, [reportId]);
          } else {
            await db.runAsync(`UPDATE Reports SET status = 'Dismissed' WHERE id = ?`, [reportId]);
          }
          loadReports();
        } catch(e) {
          console.error(e);
          Alert.alert('Error', 'Failed to perform action');
        }
      }}
    ]);
  };

  const renderReport = ({ item }) => (
    <PremiumCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.contentType}</Text>
        </View>
        <Text style={[styles.statusText, {color: item.status === 'Pending' ? COLORS.warning : COLORS.textSecondary}]}>{item.status}</Text>
      </View>
      
      <Text style={styles.reason}>Reason: {item.reason}</Text>
      <Text style={styles.preview} numberOfLines={2}>"{item.contentPreview}"</Text>
      
      {item.notes ? <Text style={styles.notes}>Notes: {item.notes}</Text> : null}
      
      <Text style={styles.reporter}>Reported by {item.reporterName} on {new Date(item.createdAt).toLocaleDateString()}</Text>
      
      {item.status === 'Pending' && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleAction(item.id, 'delete', item.contentId, item.contentType)}>
            <Feather name="trash-2" size={16} color={COLORS.error} />
            <Text style={styles.deleteText}>Delete Content</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.dismissBtn]} onPress={() => handleAction(item.id, 'dismiss', item.contentId, item.contentType)}>
            <Feather name="x-circle" size={16} color={COLORS.textSecondary} />
            <Text style={styles.dismissText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      )}
    </PremiumCard>
  );

  if (loading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Moderation</Text>
        </View>
      </View>

      <FlatList
        data={reports}
        keyExtractor={item => item.id.toString()}
        renderItem={renderReport}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="shield" title="All Clear" message="There are no pending reports." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  list: { padding: SPACING.lg },
  card: { padding: SPACING.md, marginBottom: SPACING.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  typeBadge: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  typeText: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  reason: { fontSize: 16, fontWeight: 'bold', color: COLORS.danger, marginBottom: 4 },
  preview: { fontSize: 14, color: COLORS.text, fontStyle: 'italic', marginBottom: SPACING.sm, backgroundColor: COLORS.background, padding: 8, borderRadius: 4 },
  notes: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.sm },
  reporter: { fontSize: 12, color: COLORS.textSecondary, marginBottom: SPACING.md },
  actions: { flexDirection: 'row', gap: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SPACING.sm },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SPACING.sm, borderRadius: BORDER_RADIUS.md, gap: 6 },
  deleteBtn: { backgroundColor: '#FFEBEE' },
  deleteText: { color: COLORS.error, fontWeight: 'bold', fontSize: 14 },
  dismissBtn: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  dismissText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: 14 }
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, EmptyState } from '../../../components';
import { getDB } from '../../../database/db';

export default function AdminDiscussionsList({ route, navigation }) {
  const { communityId } = route.params;
  const db = getDB();

  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDiscussions = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT d.*, m.fullName as authorName,
        (SELECT count(*) FROM Replies r WHERE r.discussionId = d.id) as replyCount
        FROM Discussions d
        LEFT JOIN Members m ON d.authorId = m.id
        WHERE d.communityId = ?
        ORDER BY d.isPinned DESC, d.createdAt DESC
      `, [communityId]);
      
      setDiscussions(result);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadDiscussions();
    });
    return unsubscribe;
  }, [navigation]);

  const togglePin = async (id, currentPinStatus) => {
    try {
      await db.runAsync(`UPDATE Discussions SET isPinned = ? WHERE id = ?`, [currentPinStatus ? 0 : 1, id]);
      loadDiscussions();
    } catch(e) { console.error(e); }
  };

  const deleteDiscussion = (id) => {
    const doDelete = async () => {
      try {
        await db.runAsync(`DELETE FROM Replies WHERE discussionId = ?`, [id]);
        await db.runAsync(`DELETE FROM Likes WHERE discussionId = ?`, [id]);
        await db.runAsync(`DELETE FROM Discussions WHERE id = ?`, [id]);
        loadDiscussions();
      } catch(e) { console.error(e); }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to remove this discussion entirely?')) {
        doDelete();
      }
    } else {
      Alert.alert('Delete Discussion', 'Are you sure you want to remove this discussion entirely?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  const renderItem = ({ item }) => (
    <PremiumCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.authorRow}>
          <Text style={styles.authorName}>{item.authorName}</Text>
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        <View style={{flexDirection: 'row', gap: 12}}>
          <TouchableOpacity onPress={() => togglePin(item.id, item.isPinned)}>
            <Feather name="anchor" size={20} color={item.isPinned ? COLORS.primary : COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteDiscussion(item.id)}>
            <Feather name="trash-2" size={20} color="#E53935" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.discussionTitle}>{item.title}</Text>
      <Text style={styles.discussionDesc} numberOfLines={2}>{item.description}</Text>

      <View style={styles.cardFooter}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{item.category}</Text>
        </View>
        <View style={styles.statItem}>
          <Feather name="message-circle" size={16} color={COLORS.textSecondary} />
          <Text style={styles.statText}>{item.replyCount || 0}</Text>
        </View>
      </View>
    </PremiumCard>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Moderate Discussions</Text>
        <View style={{width: 40}} />
      </View>

      <FlatList
        data={discussions}
        keyExtractor={(item, index) => (item?.id ? item.id.toString() : index.toString())}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="message-square" 
            title="No discussions" 
            message="There are no active discussions in this community." 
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
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.sm },
  authorRow: { flex: 1 },
  authorName: { fontWeight: 'bold', color: COLORS.text, fontSize: 15 },
  date: { fontSize: 12, color: COLORS.textSecondary },
  discussionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  discussionDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: SPACING.md },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryBadge: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  categoryBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' }
});

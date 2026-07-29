import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function DiscussionsList({ navigation }) {
  const { user } = useAuth();
  const db = getDB();

  const [discussions, setDiscussions] = useState([]);
  const [filteredDiscussions, setFilteredDiscussions] = useState([]);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState(['All', 'General Discussion', 'Business Opportunities', 'Technology', 'Marketing', 'Finance', 'Networking']);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const loadDiscussions = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT d.*, m.fullName as authorName,
        (SELECT count(*) FROM Replies r WHERE r.discussionId = d.id) as replyCount,
        (SELECT count(*) FROM Likes l WHERE l.discussionId = d.id) as likeCount
        FROM Discussions d
        LEFT JOIN Members m ON d.authorId = m.id
        WHERE d.communityId = ?
        ORDER BY d.isPinned DESC, d.createdAt DESC
      `, [user.communityId]);
      
      setDiscussions(result);
      applyFilters(result, search, selectedCategory);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadDiscussions();
    });
    return unsubscribe;
  }, [navigation]);

  const applyFilters = (data, searchText, category) => {
    let result = [...data];
    if (category !== 'All') {
      result = result.filter(d => d.category === category);
    }
    if (searchText) {
      const lower = searchText.toLowerCase();
      result = result.filter(d => 
        (d.title && d.title.toLowerCase().includes(lower)) || 
        (d.description && d.description.toLowerCase().includes(lower))
      );
    }
    setFilteredDiscussions(result);
  };

  useEffect(() => {
    applyFilters(discussions, search, selectedCategory);
  }, [search, selectedCategory]);

  const toggleLock = (id, currentLocked, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const newStatus = currentLocked ? 0 : 1;
    const doToggle = async () => {
      await db.runAsync(`UPDATE Discussions SET isLocked = ? WHERE id = ?`, [newStatus, id]);
      loadDiscussions();
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to ${newStatus ? 'lock' : 'unlock'} this discussion?`)) doToggle();
    } else {
      Alert.alert(newStatus ? 'Lock Discussion' : 'Unlock Discussion', `Are you sure you want to ${newStatus ? 'lock' : 'unlock'} this discussion?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: newStatus ? 'Lock' : 'Unlock', onPress: doToggle }
      ]);
    }
  };

  const togglePin = (id, currentPinned, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const newStatus = currentPinned ? 0 : 1;
    const doToggle = async () => {
      await db.runAsync(`UPDATE Discussions SET isPinned = ? WHERE id = ?`, [newStatus, id]);
      loadDiscussions();
    };
    doToggle();
  };

  const deleteDiscussion = (id, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const doDelete = async () => {
      try {
        await db.runAsync(`DELETE FROM Replies WHERE discussionId = ?`, [id]);
        await db.runAsync(`DELETE FROM Likes WHERE discussionId = ?`, [id]);
        await db.runAsync(`DELETE FROM Discussions WHERE id = ?`, [id]);
        loadDiscussions();
      } catch(err) {
        console.error(err);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this discussion?')) {
        doDelete();
      }
    } else {
      Alert.alert('Delete Discussion', 'Are you sure you want to delete this discussion?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  const renderItem = ({ item }) => {
    const isAdmin = user && user.role === 'admin';
    const isOwner = user && (user.id === item.authorId || isAdmin);
    return (
      <TouchableOpacity onPress={() => navigation.navigate('DiscussionDetails', { id: item.id })}>
        <PremiumCard style={[styles.card, item.isPinned && { borderLeftWidth: 4, borderLeftColor: COLORS.primary }]}>
          <View style={styles.cardHeader}>
            <View style={styles.authorRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.authorName ? item.authorName.charAt(0).toUpperCase() : 'M'}</Text>
              </View>
              <View>
                <Text style={styles.authorName}>{item.authorName}</Text>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {item.isPinned === 1 && (
                <View style={styles.pinnedTag}>
                  <Feather name="anchor" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
                  <Text style={styles.pinnedTagText}>Pinned</Text>
                </View>
              )}
              {item.isLocked === 1 && (
                <View style={styles.lockedTag}>
                  <Feather name="lock" size={12} color="#C62828" style={{ marginRight: 4 }} />
                  <Text style={styles.lockedTagText}>Locked</Text>
                </View>
              )}
              {isAdmin && (
                <>
                  <TouchableOpacity onPress={(e) => togglePin(item.id, item.isPinned, e)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Feather name="anchor" size={18} color={item.isPinned ? COLORS.primary : COLORS.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={(e) => toggleLock(item.id, item.isLocked, e)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Feather name={item.isLocked ? "lock" : "unlock"} size={18} color={item.isLocked ? '#C62828' : COLORS.textSecondary} />
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>

          <Text style={styles.discussionTitle}>{item.title}</Text>
          <Text style={styles.discussionDesc} numberOfLines={2}>{item.description}</Text>

          <View style={styles.cardFooter}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Feather name="message-circle" size={16} color={COLORS.textSecondary} />
                <Text style={styles.statText}>{item.replyCount || 0}</Text>
              </View>
              <View style={styles.statItem}>
                <Feather name="heart" size={16} color={COLORS.textSecondary} />
                <Text style={styles.statText}>{item.likeCount || 0}</Text>
              </View>
            </View>
          </View>
        </PremiumCard>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Discussions</Text>
        </View>
        <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreateDiscussion')}>
          <Feather name="plus" size={20} color="#FFF" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Feather name="search" size={20} color={COLORS.textSecondary} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search discussions..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={COLORS.textSecondary}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryTabs}>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryTab, selectedCategory === cat && styles.categoryTabActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.categoryTabText, selectedCategory === cat && styles.categoryTabTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredDiscussions}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="message-square" 
            title="No discussions yet" 
            message="Be the first to start a conversation in this community!" 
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
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  newBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    alignItems: 'center',
  },
  newBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 6 },
  searchContainer: { padding: SPACING.lg, paddingBottom: SPACING.sm },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    height: 50,
    ...SHADOWS.light,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: SPACING.sm,
    fontSize: 16,
    color: COLORS.text,
    outlineStyle: Platform.OS === 'web' ? 'none' : undefined,
  },
  categoryContainer: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  categoryTabs: { gap: SPACING.sm },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryTabText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  categoryTabTextActive: { color: '#FFF' },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.sm },
  authorRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: SPACING.sm
  },
  avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  authorName: { fontWeight: 'bold', color: COLORS.text, fontSize: 15 },
  date: { fontSize: 12, color: COLORS.textSecondary },
  discussionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  discussionDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: SPACING.md },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryBadge: { backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  categoryBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  pinnedTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  pinnedTagText: { fontSize: 11, fontWeight: 'bold', color: COLORS.primary },
  lockedTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFEBEE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  lockedTagText: { fontSize: 11, fontWeight: 'bold', color: '#C62828' },
  statsRow: { flexDirection: 'row', gap: SPACING.md },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' }
});

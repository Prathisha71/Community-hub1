import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function DiscussionDetails({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const db = getDB();

  const [discussion, setDiscussion] = useState(null);
  const [replies, setReplies] = useState([]);
  const [hasLiked, setHasLiked] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const dResult = await db.getAllAsync(`
        SELECT d.*, m.fullName as authorName,
        (SELECT count(*) FROM Replies r WHERE r.discussionId = d.id) as replyCount,
        (SELECT count(*) FROM Likes l WHERE l.discussionId = d.id) as likeCount
        FROM Discussions d
        LEFT JOIN Members m ON d.authorId = m.id
        WHERE d.id = ?
      `, [id]);
      
      if (dResult.length > 0) {
        setDiscussion(dResult[0]);
      } else {
        Alert.alert('Error', 'Discussion not found');
        navigation.goBack();
        return;
      }

      const rResult = await db.getAllAsync(`
        SELECT r.*, m.fullName as authorName
        FROM Replies r
        LEFT JOIN Members m ON r.authorId = m.id
        WHERE r.discussionId = ?
        ORDER BY r.createdAt ASC
      `, [id]);
      setReplies(rResult);

      const lResult = await db.getAllAsync(`SELECT * FROM Likes WHERE discussionId = ?`, [id]);
      setHasLiked(lResult.some(l => l.memberId === user.id));

    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const toggleLike = async () => {
    try {
      if (hasLiked) {
        await db.runAsync(`DELETE FROM Likes WHERE discussionId = ? AND memberId = ?`, [id, user.id]);
      } else {
        await db.runAsync(`INSERT INTO Likes (discussionId, memberId) VALUES (?, ?)`, [id, user.id]);
      }
      loadData();
    } catch(e) {
      console.error(e);
    }
  };

  const postReply = async () => {
    if (!replyContent.trim()) return;
    try {
      await db.runAsync(`INSERT INTO Replies (discussionId, authorId, content) VALUES (?, ?, ?)`, [id, user.id, replyContent]);
      
      // Notify original author (if not self)
      if (discussion && discussion.authorId !== user.id) {
        await db.runAsync(
          `INSERT INTO Notifications (title, message) VALUES (?, ?)`,
          [`New Reply`, `${user.fullName} replied to your discussion: ${discussion.title}`]
        );
      }

      setReplyContent('');
      loadData();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to post reply');
    }
  };

  const deleteDiscussion = () => {
    const doDelete = async () => {
      try {
        await db.runAsync(`DELETE FROM Replies WHERE discussionId = ?`, [id]);
        await db.runAsync(`DELETE FROM Likes WHERE discussionId = ?`, [id]);
        await db.runAsync(`DELETE FROM Discussions WHERE id = ?`, [id]);
        navigation.goBack();
      } catch(e) { console.error(e); }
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

  const deleteReply = (replyId) => {
    const doDeleteReply = async () => {
      try {
        await db.runAsync(`DELETE FROM Replies WHERE id = ?`, [replyId]);
        loadData();
      } catch(e) { console.error(e); }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete your message?')) {
        doDeleteReply();
      }
    } else {
      Alert.alert('Delete Message', 'Are you sure you want to delete your message?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDeleteReply }
      ]);
    }
  };

  if (loading || !discussion) {
    return <View style={styles.container} />;
  }

  const isDiscussionOwner = user && (user.id === discussion.authorId || user.role === 'admin');
  const isAdmin = user && user.role === 'admin';
  const isLocked = discussion.isLocked === 1;

  const toggleLock = async () => {
    const newLock = isLocked ? 0 : 1;
    await db.runAsync(`UPDATE Discussions SET isLocked = ? WHERE id = ?`, [newLock, id]);
    loadData();
  };

  const renderHeader = () => (
    <View style={styles.discussionHeader}>
      <View style={styles.authorRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{discussion.authorName ? discussion.authorName.charAt(0).toUpperCase() : 'M'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.authorName}>{discussion.authorName}</Text>
          <Text style={styles.date}>{new Date(discussion.createdAt).toLocaleString()}</Text>
        </View>
        {discussion.isPinned === 1 ? (
          <View style={styles.pinnedBadge}>
            <Feather name="anchor" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
            <Text style={styles.pinnedBadgeText}>Pinned</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.title}>{discussion.title}</Text>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryBadgeText}>{discussion.category}</Text>
      </View>

      {isLocked && (
        <View style={styles.lockedBanner}>
          <Feather name="lock" size={16} color="#C62828" style={{ marginRight: 8 }} />
          <Text style={styles.lockedBannerText}>Discussion Locked. Replies and likes are disabled.</Text>
        </View>
      )}

      <Text style={styles.description}>{discussion.description}</Text>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Feather name="message-circle" size={18} color={COLORS.textSecondary} />
          <Text style={styles.statText}>{discussion.replyCount || 0} Replies</Text>
        </View>
        <TouchableOpacity style={styles.statItem} onPress={toggleLike} disabled={isLocked && !isAdmin}>
          <Feather name="heart" size={18} color={hasLiked ? '#E53935' : COLORS.textSecondary} />
          <Text style={[styles.statText, hasLiked && {color: '#E53935', fontWeight: 'bold'}]}>
            {discussion.likeCount || 0} Likes
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.divider} />
      <Text style={styles.repliesTitle}>Replies</Text>
    </View>
  );

  const renderReply = ({ item }) => {
    const isReplyOwner = user && (user.id === item.authorId || isAdmin) && (!isLocked || isAdmin);
    return (
      <View style={styles.replyCard}>
        <View style={styles.replyHeader}>
          <View style={styles.replyAvatar}>
            <Text style={styles.replyAvatarText}>{item.authorName ? item.authorName.charAt(0).toUpperCase() : 'M'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.replyAuthor}>{item.authorName}</Text>
            <Text style={styles.replyDate}>{new Date(item.createdAt).toLocaleString()}</Text>
          </View>
          {isReplyOwner && (
            <TouchableOpacity onPress={() => deleteReply(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Feather name="trash-2" size={16} color={COLORS.danger} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.replyContent}>{item.content}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Discussion</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {isAdmin && (
            <TouchableOpacity onPress={toggleLock} style={styles.backBtn}>
              <Feather name={isLocked ? "lock" : "unlock"} size={20} color={isLocked ? '#C62828' : COLORS.text} />
            </TouchableOpacity>
          )}
          {isDiscussionOwner && (!isLocked || isAdmin) ? (
            <TouchableOpacity onPress={deleteDiscussion} style={styles.backBtn}>
              <Feather name="trash-2" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          ) : (
            <View style={{width: 20}} />
          )}
        </View>
      </View>

      <FlatList
        data={replies}
        keyExtractor={item => item.id.toString()}
        renderItem={renderReply}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            title="No Replies" 
            message="Be the first to reply to this discussion!" 
          />
        }
      />

      {(!isLocked || isAdmin) ? (
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder={isLocked ? "Discussion locked (Admin mode)..." : "Write a reply..."}
            value={replyContent}
            onChangeText={setReplyContent}
            multiline
            placeholderTextColor={COLORS.textSecondary}
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !replyContent.trim() && styles.sendBtnDisabled]} 
            onPress={postReply}
            disabled={!replyContent.trim()}
          >
            <Feather name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.lockedFooter}>
          <Feather name="lock" size={16} color="#C62828" style={{ marginRight: 6 }} />
          <Text style={styles.lockedFooterText}>This discussion has been locked by an administrator.</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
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
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 2 },
  discussionHeader: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.small,
    marginBottom: SPACING.lg,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  avatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md
  },
  avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  authorName: { fontWeight: 'bold', color: COLORS.text, fontSize: 16 },
  date: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.sm },
  categoryBadge: { 
    alignSelf: 'flex-start', backgroundColor: '#E3F2FD', 
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginBottom: SPACING.md 
  },
  categoryBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  pinnedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  pinnedBadgeText: { fontSize: 11, fontWeight: 'bold', color: COLORS.primary },
  lockedBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#FFCDD2', padding: SPACING.md, borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.md },
  lockedBannerText: { color: '#C62828', fontSize: 13, fontWeight: '600' },
  lockedFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFEBEE', padding: SPACING.md, borderTopWidth: 1, borderTopColor: '#FFCDD2' },
  lockedFooterText: { color: '#C62828', fontSize: 13, fontWeight: '600' },
  description: { fontSize: 16, color: COLORS.text, lineHeight: 24, marginBottom: SPACING.lg },
  statsRow: { flexDirection: 'row', gap: SPACING.xl },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontSize: 15, color: COLORS.textSecondary, fontWeight: '500' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.lg },
  repliesTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  
  replyCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    ...SHADOWS.light,
  },
  replyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  replyAvatar: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center', marginRight: SPACING.sm
  },
  replyAvatarText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: 14 },
  replyAuthor: { fontWeight: '600', color: COLORS.text, fontSize: 14 },
  replyDate: { fontSize: 11, color: COLORS.textSecondary },
  replyContent: { fontSize: 15, color: COLORS.text, lineHeight: 22 },

  inputContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? SPACING.xl : SPACING.md,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 45,
    maxHeight: 120,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 16,
    color: COLORS.text,
    outlineStyle: Platform.OS === 'web' ? 'none' : undefined,
  },
  sendBtn: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  sendBtnDisabled: {
    backgroundColor: '#B0BEC5',
  }
});

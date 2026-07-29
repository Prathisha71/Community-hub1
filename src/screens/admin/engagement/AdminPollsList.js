import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, EmptyState } from '../../../components';
import { getDB } from '../../../database/db';

export default function AdminPollsList({ route, navigation }) {
  const { communityId } = route.params;
  const db = getDB();

  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPolls = async () => {
    try {
      const pResult = await db.getAllAsync(`SELECT * FROM Polls WHERE communityId = ? ORDER BY createdAt DESC`, [communityId]);
      
      const pollsWithOptions = await Promise.all(pResult.map(async (poll) => {
        const options = await db.getAllAsync(`SELECT * FROM PollOptions WHERE pollId = ?`, [poll.id]);
        
        const optionsWithVotes = await Promise.all(options.map(async (opt) => {
          const votes = await db.getAllAsync(`SELECT count(*) as count FROM PollVotes WHERE optionId = ?`, [opt.id]);
          return { ...opt, voteCount: votes[0]?.count || 0 };
        }));
        
        const totalVotes = optionsWithVotes.reduce((sum, opt) => sum + opt.voteCount, 0);

        return {
          ...poll,
          options: optionsWithVotes,
          totalVotes
        };
      }));

      setPolls(pollsWithOptions);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadPolls();
    });
    return unsubscribe;
  }, [navigation]);

  const togglePollStatus = async (pollId, isClosed) => {
    try {
      await db.runAsync(`UPDATE Polls SET isClosed = ? WHERE id = ?`, [isClosed ? 0 : 1, pollId]);
      loadPolls();
    } catch(e) {
      console.error(e);
    }
  };

  const deletePoll = (pollId) => {
    const doDelete = async () => {
      try {
        await db.runAsync(`DELETE FROM PollVotes WHERE pollId = ?`, [pollId]);
        await db.runAsync(`DELETE FROM PollOptions WHERE pollId = ?`, [pollId]);
        await db.runAsync(`DELETE FROM Polls WHERE id = ?`, [pollId]);
        loadPolls();
      } catch(e) { console.error(e); }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this poll? All votes will be lost.')) doDelete();
    } else {
      Alert.alert('Delete Poll', 'Are you sure you want to delete this poll? All votes will be lost.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  const renderPoll = ({ item }) => (
    <PremiumCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.typeBadge}>
          <Feather name="bar-chart-2" size={14} color={COLORS.primary} style={{marginRight: 4}} />
          <Text style={styles.typeBadgeText}>Poll</Text>
        </View>
        <View style={{flexDirection: 'row', gap: 10}}>
          <TouchableOpacity onPress={() => togglePollStatus(item.id, item.isClosed)}>
            <Feather name={item.isClosed ? "unlock" : "lock"} size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deletePoll(item.id)}>
            <Feather name="trash-2" size={20} color="#E53935" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.question}>{item.question}</Text>
      <View style={styles.optionsContainer}>
        {item.options.map(opt => {
          const percentage = item.totalVotes > 0 ? Math.round((opt.voteCount / item.totalVotes) * 100) : 0;
          return (
            <View key={opt.id} style={styles.optionRow}>
              <Text style={styles.optionText}>{opt.optionText}</Text>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.percentageText}>{percentage}%</Text>
                <Text style={styles.voteCountText}>({opt.voteCount})</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{item.totalVotes} Total Votes</Text>
        {item.isClosed === 1 && (
          <View style={styles.closedBadge}>
            <Text style={styles.closedBadgeText}>Closed</Text>
          </View>
        )}
      </View>
    </PremiumCard>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Manage Polls</Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreatePoll', { communityId })}>
          <Feather name="plus" size={20} color="#FFF" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={polls}
        keyExtractor={(item, index) => (item?.id ? item.id.toString() : index.toString())}
        renderItem={renderPoll}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="bar-chart-2" 
            title="No Polls" 
            message="You haven't created any polls for this community yet." 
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
  card: { padding: SPACING.lg, marginBottom: SPACING.lg },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  typeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  typeBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  question: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  optionsContainer: { marginTop: SPACING.xs },
  optionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  optionText: { fontSize: 15, color: COLORS.text, flex: 1 },
  percentageText: { fontSize: 14, fontWeight: 'bold', color: COLORS.primary, marginRight: 6 },
  voteCountText: { fontSize: 13, color: COLORS.textSecondary },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.md, paddingTop: SPACING.sm },
  footerText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  closedBadge: { backgroundColor: '#FFEBEE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  closedBadgeText: { color: '#C62828', fontSize: 11, fontWeight: 'bold' }
});

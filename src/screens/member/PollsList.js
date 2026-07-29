import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function PollsList({ navigation }) {
  const { user } = useAuth();
  const db = getDB();

  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPolls = async () => {
    try {
      const pResult = await db.getAllAsync(`SELECT * FROM Polls WHERE communityId = ? ORDER BY createdAt DESC`, [user.communityId]);
      
      const pollsWithOptions = await Promise.all(pResult.map(async (poll) => {
        const options = await db.getAllAsync(`SELECT * FROM PollOptions WHERE pollId = ?`, [poll.id]);
        
        // Count votes per option
        const optionsWithVotes = await Promise.all(options.map(async (opt) => {
          const votes = await db.getAllAsync(`SELECT count(*) as count FROM PollVotes WHERE optionId = ?`, [opt.id]);
          return { ...opt, voteCount: votes[0]?.count || 0 };
        }));

        // Check if user has voted
        const userVote = await db.getAllAsync(`SELECT optionId FROM PollVotes WHERE pollId = ? AND memberId = ?`, [poll.id, user.id]);
        
        const totalVotes = optionsWithVotes.reduce((sum, opt) => sum + opt.voteCount, 0);

        return {
          ...poll,
          options: optionsWithVotes,
          totalVotes,
          userVotedOptionId: userVote.length > 0 ? userVote[0].optionId : null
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

  const handleVote = async (pollId, optionId) => {
    try {
      await db.runAsync(`INSERT INTO PollVotes (pollId, optionId, memberId) VALUES (?, ?, ?)`, [pollId, optionId, user.id]);
      loadPolls();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to cast vote');
    }
  };

  const renderPoll = ({ item }) => (
    <PremiumCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.typeBadge}>
          <Feather name="bar-chart-2" size={14} color={COLORS.primary} style={{marginRight: 4}} />
          <Text style={styles.typeBadgeText}>Poll</Text>
        </View>
        <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>

      <Text style={styles.question}>{item.question}</Text>
      {item.description ? <Text style={styles.description}>{item.description}</Text> : null}

      <View style={styles.optionsContainer}>
        {item.options.map(opt => {
          const percentage = item.totalVotes > 0 ? Math.round((opt.voteCount / item.totalVotes) * 100) : 0;
          const isSelected = item.userVotedOptionId === opt.id;
          const showResults = item.userVotedOptionId !== null || item.isClosed === 1;

          return (
            <TouchableOpacity 
              key={opt.id} 
              style={[
                styles.optionBtn,
                isSelected && styles.optionBtnSelected,
                showResults && styles.optionBtnResultView
              ]}
              disabled={item.userVotedOptionId !== null || item.isClosed === 1}
              onPress={() => handleVote(item.id, opt.id)}
            >
              {showResults && (
                <View style={[
                  styles.progressFill, 
                  { width: `${percentage}%` },
                  isSelected && { backgroundColor: '#E3F2FD' }
                ]} />
              )}
              
              <View style={styles.optionContent}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  {!showResults && (
                    <View style={styles.radioCircle} />
                  )}
                  {isSelected && (
                    <Feather name="check-circle" size={18} color={COLORS.primary} style={{marginRight: 8}} />
                  )}
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                    {opt.optionText}
                  </Text>
                </View>
                
                {showResults && (
                  <Text style={[styles.percentageText, isSelected && styles.percentageTextSelected]}>
                    {percentage}%
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{item.totalVotes} Votes</Text>
        {item.isClosed === 1 ? (
          <View style={styles.closedBadge}>
            <Text style={styles.closedBadgeText}>Closed</Text>
          </View>
        ) : item.userVotedOptionId ? (
          <Text style={styles.votedText}>You voted</Text>
        ) : null}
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
          <Text style={styles.title}>Community Polls</Text>
        </View>
      </View>

      <FlatList
        data={polls}
        keyExtractor={item => item.id.toString()}
        renderItem={renderPoll}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="bar-chart-2" 
            title="No Polls Available" 
            message="There are no active polls in this community right now." 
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
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.lg },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  typeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  typeBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  date: { fontSize: 12, color: COLORS.textSecondary },
  question: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 6 },
  description: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.md },
  optionsContainer: { marginTop: SPACING.md },
  optionBtn: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: COLORS.card
  },
  optionBtnSelected: {
    borderColor: COLORS.primary,
  },
  optionBtnResultView: {
    borderWidth: 1,
  },
  progressFill: {
    position: 'absolute',
    top: 0, bottom: 0, left: 0,
    backgroundColor: '#F0F0F0',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  radioCircle: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  optionText: { fontSize: 15, color: COLORS.text, fontWeight: '500' },
  optionTextSelected: { color: COLORS.primary, fontWeight: 'bold' },
  percentageText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: 'bold' },
  percentageTextSelected: { color: COLORS.primary },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.md, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  footerText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  closedBadge: { backgroundColor: '#FFEBEE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  closedBadgeText: { color: '#C62828', fontSize: 11, fontWeight: 'bold' },
  votedText: { color: COLORS.primary, fontSize: 13, fontWeight: 'bold' }
});

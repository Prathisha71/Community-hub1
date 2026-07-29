import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../../theme/theme';
import { PremiumCard, EmptyState } from '../../../components';
import { getDB } from '../../../database/db';

export default function EngagementDashboard({ navigation }) {
  const db = getDB();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCommunities = async () => {
    try {
      const result = await db.getAllAsync('SELECT * FROM Communities');
      
      // Let's also attach some simple stats if possible, or just the list
      const enhanced = await Promise.all(result.map(async (c) => {
        const dCount = await db.getAllAsync('SELECT count(*) as c FROM Discussions WHERE communityId = ?', [c.id]);
        const pCount = await db.getAllAsync('SELECT count(*) as c FROM Polls WHERE communityId = ?', [c.id]);
        const aCount = await db.getAllAsync('SELECT count(*) as c FROM Announcements WHERE communityId = ?', [c.id]);
        
        return {
          ...c,
          dCount: dCount[0]?.c || 0,
          pCount: pCount[0]?.c || 0,
          aCount: aCount[0]?.c || 0
        };
      }));

      setCommunities(enhanced);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCommunities();
    });
    return unsubscribe;
  }, [navigation]);

  const renderCommunity = ({ item }) => (
    <PremiumCard style={styles.card}>
      <Text style={styles.communityName}>{item.name}</Text>
      <Text style={styles.communityDesc} numberOfLines={2}>{item.description}</Text>
      
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{item.dCount}</Text>
          <Text style={styles.statLabel}>Discussions</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{item.pCount}</Text>
          <Text style={styles.statLabel}>Polls</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{item.aCount}</Text>
          <Text style={styles.statLabel}>Alerts</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => navigation.navigate('AdminDiscussionsList', { communityId: item.id })}
        >
          <Feather name="message-square" size={18} color={COLORS.primary} style={{marginBottom: 4}} />
          <Text style={styles.actionBtnText}>Moderate</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => navigation.navigate('AdminPollsList', { communityId: item.id })}
        >
          <Feather name="bar-chart-2" size={18} color={COLORS.primary} style={{marginBottom: 4}} />
          <Text style={styles.actionBtnText}>Polls</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => navigation.navigate('AdminAnnouncementsList', { communityId: item.id })}
        >
          <Feather name="bell" size={18} color={COLORS.primary} style={{marginBottom: 4}} />
          <Text style={styles.actionBtnText}>Announce</Text>
        </TouchableOpacity>
      </View>
    </PremiumCard>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Community Engagement</Text>
        <Text style={styles.subtitle}>Select a community to manage content</Text>
      </View>

      <FlatList
        data={communities}
        keyExtractor={item => item.id.toString()}
        renderItem={renderCommunity}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="users" 
            title="No Communities" 
            message="You need to create a community first." 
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
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.lg },
  communityName: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  communityDesc: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.md },
  
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  statBox: { alignItems: 'center', flex: 1 },
  statNumber: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  }
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, EmptyState } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function CommunityPortal({ navigation }) {
  const { user, login } = useAuth();
  const db = getDB();
  const [currentCommunity, setCurrentCommunity] = useState(null);
  const [allCommunities, setAllCommunities] = useState([]);
  const [requestedIds, setRequestedIds] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const comms = await db.getAllAsync("SELECT * FROM Communities WHERE status = 'Active'");
      setAllCommunities(comms);
      
      const uniqueCats = ['All', ...new Set(comms.map(c => c.category).filter(Boolean))];
      setCategories(uniqueCats);

      if (user?.id) {
        const pending = await db.getAllAsync("SELECT * FROM CommunityRequests WHERE memberId = ? AND status = 'Pending'", [user.id]);
        setRequestedIds(pending.map(p => p.communityId));
      }

      if (user?.communityId) {
        const current = comms.find(c => c.id === user.communityId);
        setCurrentCommunity(current || null);
      } else {
        setCurrentCommunity(null);
      }
    } catch(e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleJoin = async (community) => {
    const confirmMessage = currentCommunity 
      ? `Send request to switch from ${currentCommunity.name} to ${community.name}? Your request will be sent to the Admin for approval.`
      : `Send request to join ${community.name}? Your request will be sent to the Admin for approval.`;
      
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(confirmMessage);
      if (confirmed) {
        executeJoinRequest(community);
      }
    } else {
      Alert.alert('Request Community Access', confirmMessage, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send Request', onPress: () => executeJoinRequest(community) }
      ]);
    }
  };

  const executeJoinRequest = async (community) => {
    try {
      await db.runAsync(
        `INSERT INTO CommunityRequests (memberId, communityId, status) VALUES (?, ?, 'Pending')`,
        [user.id, community.id, 'Pending']
      );
      await db.runAsync(
        `INSERT INTO Notifications (title, message) VALUES (?, ?)`,
        ['Community Access Request', `${user.fullName} (${user.companyName}) requested to join ${community.name}.`]
      );
      if (Platform.OS === 'web') {
        alert(`Request Sent! Your request to join "${community.name}" has been sent to the Admin for approval.`);
      } else {
        Alert.alert('Request Sent', `Your request to join "${community.name}" has been sent to the Admin for approval.`);
      }
      loadData();
    } catch(e) {
      if (Platform.OS === 'web') alert('Failed to send join request.');
      else Alert.alert('Error', 'Failed to send join request.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const filteredCommunities = allCommunities.filter(c => 
    (selectedCategory === 'All' || c.category === selectedCategory) &&
    c.id !== currentCommunity?.id
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Community Portal</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* Current Community */}
        <Text style={styles.sectionTitle}>Your Active Community</Text>
        {currentCommunity ? (
          <PremiumCard style={styles.activeCard}>
            <View style={styles.communityHeader}>
              <View style={[styles.communityIcon, { backgroundColor: COLORS.success + '20' }]}>
                <Feather name="check-circle" size={24} color={COLORS.success} />
              </View>
              <View style={styles.communityInfo}>
                <Text style={styles.communityName}>{currentCommunity.name}</Text>
                <Text style={styles.communityCategory}>{currentCommunity.category}</Text>
              </View>
            </View>
            <Text style={styles.communityDescription}>{currentCommunity.description}</Text>
            <PrimaryButton title="Access Feed" onPress={() => navigation.navigate('CommunityFeed')} />
          </PremiumCard>
        ) : (
          <PremiumCard>
            <EmptyState icon="compass" title="Not Assigned" message="You aren't in a community yet. Browse below to join one!" />
          </PremiumCard>
        )}

        {/* Browser */}
        <Text style={[styles.sectionTitle, { marginTop: SPACING.xl }]}>Explore Communities</Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.tabBtn, selectedCategory === cat && styles.tabBtnActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.tabText, selectedCategory === cat && styles.tabTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.browserGrid}>
          {filteredCommunities.length > 0 ? (
            filteredCommunities.map(community => (
              <PremiumCard key={community.id} style={styles.browserCard}>
                <View style={styles.communityHeader}>
                  <View style={styles.communityIcon}>
                    <Feather name="users" size={24} color={COLORS.primary} />
                  </View>
                  <View style={styles.communityInfo}>
                    <Text style={styles.communityName}>{community.name}</Text>
                    <Text style={styles.communityCategory}>{community.category}</Text>
                  </View>
                </View>
                <Text style={styles.communityDescription} numberOfLines={2}>{community.description}</Text>
                <View style={{flex: 1}} />
                {requestedIds.includes(community.id) ? (
                  <View style={[styles.joinBtn, styles.requestedBtn]}>
                    <Feather name="clock" size={16} color="#E65100" style={{ marginRight: 6 }} />
                    <Text style={styles.requestedBtnText}>Requested (Pending Approval)</Text>
                  </View>
                ) : (
                  <TouchableOpacity 
                    style={styles.joinBtn}
                    onPress={() => handleJoin(community)}
                  >
                    <Text style={styles.joinBtnText}>Request to Join</Text>
                  </TouchableOpacity>
                )}
              </PremiumCard>
            ))
          ) : (
            <Text style={styles.noResultsText}>No other communities found in this category.</Text>
          )}
        </View>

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
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  activeCard: {
    borderWidth: 2,
    borderColor: COLORS.success,
  },
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  communityIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  communityInfo: { flex: 1 },
  communityName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  communityCategory: { fontSize: 14, color: COLORS.primary, fontWeight: '500' },
  communityDescription: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: SPACING.md },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  tabBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  tabTextActive: { color: '#FFF' },
  browserGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  browserCard: {
    flex: 1,
    minWidth: 300,
  },
  joinBtn: {
    backgroundColor: '#E3F2FD',
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: SPACING.md,
  },
  joinBtnText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 15,
  },
  requestedBtn: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  requestedBtnText: {
    color: '#E65100',
    fontWeight: 'bold',
    fontSize: 14,
  },
  noResultsText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    paddingHorizontal: SPACING.sm,
  }
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { getDB } from '../../database/db';

export default function ApprovalsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('members'); // 'members' | 'community'
  const [memberRequests, setMemberRequests] = useState([]);
  const [communityRequests, setCommunityRequests] = useState([]);
  const db = getDB();

  const loadRequests = async () => {
    try {
      const mRes = await db.getAllAsync(`
        SELECT m.*, c.name as communityName 
        FROM Members m 
        LEFT JOIN Communities c ON m.communityId = c.id 
        WHERE m.status = 'Pending' 
        ORDER BY m.createdAt DESC
      `);
      setMemberRequests(mRes);

      const cRes = await db.getAllAsync(`
        SELECT * FROM CommunityRequests WHERE status = 'Pending'
      `);
      setCommunityRequests(cRes);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadRequests();
    });
    return unsubscribe;
  }, [navigation]);

  const handleMemberAction = async (id, action) => {
    const newStatus = action === 'approve' ? 'Approved' : 'Rejected';
    const message = action === 'approve' ? 'approve this member?' : 'reject this member?';
    
    const execute = async () => {
      try {
        await db.runAsync('UPDATE Members SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [newStatus, id]);
        loadRequests();
      } catch(e) {
        if (Platform.OS === 'web') alert('Failed to update member status');
        else Alert.alert('Error', 'Failed to update member status');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to ${message}`)) execute();
    } else {
      Alert.alert('Confirm Action', `Are you sure you want to ${message}`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', style: action === 'approve' ? 'default' : 'destructive', onPress: execute }
      ]);
    }
  };

  const handleCommunityAction = async (req, action) => {
    const isApprove = action === 'approve';
    const newStatus = isApprove ? 'Approved' : 'Rejected';
    const message = isApprove 
      ? `approve ${req.fullName}'s request to join ${req.requestedCommunityName}?`
      : `decline ${req.fullName}'s request to join ${req.requestedCommunityName}?`;

    const execute = async () => {
      try {
        await db.runAsync('UPDATE CommunityRequests SET status = ? WHERE id = ?', [newStatus, req.id]);
        if (isApprove) {
          await db.runAsync('UPDATE Members SET communityId = ? WHERE id = ?', [req.communityId, req.memberId]);
          await db.runAsync(
            'INSERT INTO Notifications (title, message) VALUES (?, ?)',
            ['Community Access Approved!', `Your request to join ${req.requestedCommunityName} has been approved by the Admin!`]
          );
        }
        loadRequests();
      } catch(e) {
        if (Platform.OS === 'web') alert('Failed to process community request');
        else Alert.alert('Error', 'Failed to process community request');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to ${message}`)) execute();
    } else {
      Alert.alert('Confirm Action', `Are you sure you want to ${message}`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', style: isApprove ? 'default' : 'destructive', onPress: execute }
      ]);
    }
  };

  const renderMemberItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Feather name="user" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.name}>{item.fullName}</Text>
            <Text style={styles.company}>{item.companyName} • {item.communityName || 'No Community'}</Text>
          </View>
          <View style={styles.dateBadge}>
            <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Feather name="phone" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>{item.phone}</Text>
          </View>
          <View style={styles.detailItem}>
            <Feather name="link" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>Ref: {item.referencePhone || 'None'}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.rejectBtn]} 
            onPress={() => handleMemberAction(item.id, 'reject')}
          >
            <Feather name="x" size={18} color={COLORS.danger} />
            <Text style={[styles.actionBtnText, { color: COLORS.danger }]}>Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.approveBtn]} 
            onPress={() => handleMemberAction(item.id, 'approve')}
          >
            <Feather name="check" size={18} color="#FFF" />
            <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Approve Member</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderCommunityItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.avatar, { backgroundColor: '#E3F2FD' }]}>
            <Feather name="users" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.name}>{item.fullName}</Text>
            <Text style={styles.company}>{item.companyName} ({item.phone})</Text>
          </View>
          <View style={styles.dateBadge}>
            <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>Current Community:</Text>
            <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.text }}>{item.currentCommunityName || 'None'}</Text>
          </View>
          <Feather name="arrow-right" size={20} color={COLORS.primary} style={{ alignSelf: 'center' }} />
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>Requested Community:</Text>
            <Text style={{ fontSize: 14, fontWeight: 'bold', color: COLORS.primary }}>{item.requestedCommunityName}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.rejectBtn]} 
            onPress={() => handleCommunityAction(item, 'reject')}
          >
            <Feather name="x" size={18} color={COLORS.danger} />
            <Text style={[styles.actionBtnText, { color: COLORS.danger }]}>Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.approveBtn]} 
            onPress={() => handleCommunityAction(item, 'approve')}
          >
            <Feather name="check" size={18} color="#FFF" />
            <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Approve Access</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const totalPending = memberRequests.length + communityRequests.length;

  return (
    <View style={styles.container}>
      <View style={styles.screenHeader}>
        <Text style={styles.title}>Pending Approvals</Text>
        {totalPending > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{totalPending} Pending</Text>
          </View>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'members' && styles.tabBtnActive]} 
          onPress={() => setActiveTab('members')}
        >
          <Text style={[styles.tabText, activeTab === 'members' && styles.tabTextActive]}>
            Member Accounts ({memberRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'community' && styles.tabBtnActive]} 
          onPress={() => setActiveTab('community')}
        >
          <Text style={[styles.tabText, activeTab === 'community' && styles.tabTextActive]}>
            Community Requests ({communityRequests.length})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentWrapper}>
        {activeTab === 'members' ? (
          <FlatList
            data={memberRequests}
            keyExtractor={item => item.id.toString()}
            renderItem={renderMemberItem}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<EmptyState title="No Pending Members" message="There are no new member registration accounts awaiting approval." />}
          />
        ) : (
          <FlatList
            data={communityRequests}
            keyExtractor={item => item.id.toString()}
            renderItem={renderCommunityItem}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<EmptyState title="No Community Requests" message="There are no community join/switch requests awaiting approval." />}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  screenHeader: {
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#FFF',
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  countBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
  },
  countText: {
    color: '#F57C00',
    fontWeight: 'bold',
    fontSize: 12,
  },
  contentWrapper: {
    flex: 1,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  cardWrapper: { marginBottom: SPACING.md },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.small,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  cardInfo: { flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  company: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  dateBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dateText: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  detailsRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: BORDER_RADIUS.round,
    gap: 6,
  },
  rejectBtn: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  approveBtn: {
    backgroundColor: COLORS.success,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  }
});

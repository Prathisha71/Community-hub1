import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl, 
  TouchableOpacity, 
  Image,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, useTheme } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function AdminDashboard({ navigation }) {
  const { user, logout } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const db = getDB();
  
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalCommunities: 0,
    approvedMembers: 0,
    pendingApprovals: 0,
    disabledCommunities: 0,
  });

  const [pendingMembers, setPendingMembers] = useState([]);
  const [recentCommunities, setRecentCommunities] = useState([]);
  const [recentMembers, setRecentMembers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const loadData = async () => {
    try {
      // Load Stats
      const cTotal = await db.getAllAsync('SELECT count(*) as count FROM Communities');
      const mAppr = await db.getAllAsync(`SELECT count(*) as count FROM Members WHERE status = 'Approved'`);
      const mPend = await db.getAllAsync(`SELECT count(*) as count FROM Members WHERE status = 'Pending'`);
      const cDis = await db.getAllAsync(`SELECT count(*) as count FROM Communities WHERE status = 'Inactive'`);
      
      setStats({
        totalCommunities: cTotal[0]?.count || 0,
        approvedMembers: mAppr[0]?.count || 0,
        pendingApprovals: mPend[0]?.count || 0,
        disabledCommunities: cDis[0]?.count || 0,
      });

      // Load Pending Approvals (First 3)
      const pMembers = await db.getAllAsync(`
        SELECT m.*, c.name as communityName 
        FROM Members m 
        LEFT JOIN Communities c ON m.communityId = c.id 
        WHERE m.status = 'Pending' 
        ORDER BY m.createdAt DESC LIMIT 3
      `);
      setPendingMembers(pMembers);

      // Load Recent Communities (Last 3)
      const rComms = await db.getAllAsync(`
        SELECT * FROM Communities 
        ORDER BY createdAt DESC LIMIT 3
      `);
      setRecentCommunities(rComms);

      // Load Recent Approved Members (Last 3)
      const rMembers = await db.getAllAsync(`
        SELECT m.*, c.name as communityName 
        FROM Members m 
        LEFT JOIN Communities c ON m.communityId = c.id 
        WHERE m.status = 'Approved' 
        ORDER BY m.updatedAt DESC LIMIT 3
      `);
      setRecentMembers(rMembers);

      // Load Notifications (Latest 5 unread)
      const notifs = await db.getAllAsync(`
        SELECT * FROM Notifications 
        WHERE isRead = 0 
        ORDER BY createdAt DESC LIMIT 5
      `);
      setNotifications(notifs);
      
      const unreadCount = await db.getAllAsync(`SELECT count(*) as count FROM Notifications WHERE isRead = 0`);
      setUnreadNotifCount(unreadCount[0]?.count || 0);

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData().then(() => setRefreshing(false));
  };

  const handleProfilePress = () => {
    navigation.navigate('AdminProfile');
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Generate welcome summary based on DB
  let welcomeSummary = "No pending approvals.";
  if (stats.pendingApprovals > 0) {
    welcomeSummary = `You have ${stats.pendingApprovals} pending member approval${stats.pendingApprovals > 1 ? 's' : ''}.`;
  } else if (stats.totalCommunities > 0) {
    welcomeSummary = `${stats.totalCommunities} communit${stats.totalCommunities > 1 ? 'ies are' : 'y is'} active.`;
  } else {
    welcomeSummary = "No communities created yet.";
  }

  const EmptyState = ({ icon, message }) => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <Feather name={icon} size={24} color={COLORS.textSecondary} />
      </View>
      <Text style={styles.emptyStateText}>{message}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Top App Bar */}
        <View style={styles.appBar}>
          <View style={styles.appBarLeft}>
            <TouchableOpacity onPress={handleProfilePress}>
              {user?.profilePicture ? (
                <Image source={{ uri: user.profilePicture }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{user?.name ? user.name.charAt(0).toUpperCase() : 'A'}</Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.appBarTitles}>
              <Text style={styles.dateText}>{today}</Text>
              <Text style={styles.welcomeText}>Welcome, {user?.name || 'Admin'}</Text>
            </View>
          </View>
          
          <View style={styles.appBarRight}>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.iconBtn}>
              <Feather name="bell" size={24} color={COLORS.text} />
              {unreadNotifCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadNotifCount > 9 ? '9+' : unreadNotifCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity onPress={logout} style={styles.iconBtn}>
              <Feather name="log-out" size={24} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeCardTitle}>Welcome back, Admin</Text>
          <Text style={styles.welcomeCardSummary}>{welcomeSummary}</Text>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActionsList}>
          <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('Communities', { screen: 'ManageCommunity' })}>
            <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
              <Feather name="plus-circle" size={24} color="#1976D2" />
            </View>
            <Text style={styles.quickActionText}>Create Community</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('Approvals')}>
            <View style={[styles.quickActionIcon, { backgroundColor: '#FFF3E0' }]}>
              <Feather name="user-check" size={24} color="#F57C00" />
            </View>
            <Text style={styles.quickActionText}>Pending Approvals</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('Members')}>
            <View style={[styles.quickActionIcon, { backgroundColor: '#E8F5E9' }]}>
              <Feather name="users" size={24} color="#388E3C" />
            </View>
            <Text style={styles.quickActionText}>Members</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('Communities')}>
            <View style={[styles.quickActionIcon, { backgroundColor: '#F3E5F5' }]}>
              <Feather name="grid" size={24} color="#7B1FA2" />
            </View>
            <Text style={styles.quickActionText}>Communities</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Overview Cards */}
        <Text style={styles.sectionHeader}>Overview</Text>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewValue}>{stats.totalCommunities}</Text>
            <Text style={styles.overviewLabel}>Total Communities</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewValue}>{stats.approvedMembers}</Text>
            <Text style={styles.overviewLabel}>Approved Members</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={[styles.overviewValue, { color: '#F57C00' }]}>{stats.pendingApprovals}</Text>
            <Text style={styles.overviewLabel}>Pending Approvals</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewValue}>{stats.disabledCommunities}</Text>
            <Text style={styles.overviewLabel}>Disabled Communities</Text>
          </View>
        </View>

        {/* Pending Approvals Preview */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeader}>Pending Approvals</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Approvals')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {pendingMembers.length > 0 ? (
          pendingMembers.map((member) => (
            <View key={member.id} style={styles.listCard}>
              <View style={styles.listCardHeader}>
                <View style={styles.listAvatar}>
                  <Feather name="user" size={16} color={COLORS.textSecondary} />
                </View>
                <View style={styles.listCardInfo}>
                  <Text style={styles.listCardTitle}>{member.fullName}</Text>
                  <Text style={styles.listCardSubtitle}>{member.companyName} • {member.communityName || 'No Community'}</Text>
                </View>
              </View>
              <View style={styles.listCardActions}>
                <TouchableOpacity style={styles.actionBtnOutline} onPress={() => navigation.navigate('Approvals')}>
                  <Text style={styles.actionBtnOutlineText}>View Details</Text>
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.danger }]} onPress={() => navigation.navigate('Approvals')}>
                    <Feather name="x" size={16} color="#FFF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.success }]} onPress={() => navigation.navigate('Approvals')}>
                    <Feather name="check" size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        ) : (
          <EmptyState icon="check-circle" message="No pending approvals." />
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA', // Off-white modern bg
  },
  scroll: {
    padding: SPACING.md,
    paddingTop: SPACING.xl, 
    paddingBottom: SPACING.xl * 2,
    maxWidth: 1200, // Responsive max width for web
    alignSelf: 'center',
    width: '100%'
  },
  
  // App Bar
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  appBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: SPACING.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  appBarTitles: {
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  appBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBtn: {
    padding: SPACING.xs,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.danger,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // Welcome Card
  welcomeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  welcomeCardTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  welcomeCardSummary: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
  },

  // Quick Actions
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  viewAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  quickActionsList: {
    gap: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  quickActionBtn: {
    alignItems: 'center',
    width: 80,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '500',
  },

  // Overview Cards
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  overviewCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#FFF',
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.small,
  },
  overviewValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },

  // List Cards (Pending)
  listCard: {
    backgroundColor: '#FFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  listCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  listAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  listCardInfo: {
    flex: 1,
  },
  listCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  listCardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listCardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  actionBtnOutline: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  actionBtnOutlineText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Compact Cards (Recent)
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  compactCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  compactCardInfo: {
    flex: 1,
  },
  compactCardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  compactCardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Notifications
  notificationWrapper: {
    backgroundColor: '#FFF',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    ...SHADOWS.small,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.md,
  },
  notifContent: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  notifMessage: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: '#FFF',
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.small,
  },
  emptyIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  }
});

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { SPACING, BORDER_RADIUS, SHADOWS, useTheme, COLORS } from '../../theme/theme';
import { PremiumCard, PrimaryButton } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function MemberDashboard({ navigation }) {
  const { user, logout } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const db = getDB();
  const [community, setCommunity] = useState(null);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (user?.communityId) {
      try {
        const result = await db.getAllAsync('SELECT * FROM Communities WHERE id = ?', [user.communityId]);
        if (result.length > 0) {
          setCommunity(result[0]);
        }
      } catch(e) {
        console.error(e);
      }
    }
    try {
      const notifs = await db.getAllAsync(`SELECT count(*) as count FROM Notifications WHERE isRead = 0`);
      setUnreadNotifCount(notifs[0]?.count || 0);
    } catch(e) {}
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [user])
  );

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved': return colors.success;
      case 'Rejected': return colors.danger;
      case 'Suspended': return colors.warning;
      default: return colors.warning;
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Approved': return 'check-circle';
      case 'Rejected': return 'x-circle';
      case 'Suspended': return 'alert-triangle';
      default: return 'clock';
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* App Bar */}
      <View style={[styles.appBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.appBarLeft}>
          <TouchableOpacity style={[styles.avatar, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate('MyProfile')}>
            <Text style={styles.avatarText}>{user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'M'}</Text>
          </TouchableOpacity>
          <View>
            <Text style={[styles.welcomeText, { color: colors.text }]}>Hello, {user?.fullName || 'Member'}</Text>
            <Text style={[styles.companyText, { color: colors.textSecondary }]}>{user?.companyName || 'No Company'}</Text>
          </View>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
          <TouchableOpacity onPress={() => navigation.navigate('GlobalSearch')} style={[styles.iconBtn, { backgroundColor: COLORS.background }]}>
            <Feather name="search" size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('CalendarScreen')} style={[styles.iconBtn, { backgroundColor: COLORS.background }]}>
            <Feather name="calendar" size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={[styles.iconBtn, { backgroundColor: COLORS.background, position: 'relative' }]}>
            <Feather name="bell" size={22} color={colors.text} />
            {unreadNotifCount > 0 && (
              <View style={styles.badgeDot}>
                <Text style={styles.badgeDotText}>{unreadNotifCount > 9 ? '9+' : unreadNotifCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('SettingsScreen')} style={[styles.iconBtn, { backgroundColor: COLORS.background }]}>
            <Feather name="settings" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* Status Card */}
        <PremiumCard style={styles.statusCard}>
          <View style={[styles.statusIconWrapper, { backgroundColor: getStatusColor(user?.status) + '20' }]}>
            <Feather name={getStatusIcon(user?.status)} size={32} color={getStatusColor(user?.status)} />
          </View>
          <Text style={[styles.statusTitle, { color: colors.textSecondary }]}>Application Status</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(user?.status) }]}>
            <Text style={styles.statusBadgeText}>{user?.status || 'Pending'}</Text>
          </View>
          {user?.status === 'Pending' && (
            <Text style={[styles.statusMessage, { color: colors.textSecondary }]}>
              Your account is currently under review by an administrator. You will gain full access to the community once approved.
            </Text>
          )}
          {user?.status === 'Suspended' && (
            <Text style={[styles.statusMessage, { color: colors.textSecondary }]}>
              Your account has been suspended by an administrator. Please contact support for more details.
            </Text>
          )}
          {user?.status === 'Rejected' && (
            <Text style={[styles.statusMessage, { color: colors.textSecondary }]}>
              Your application was not approved. If you believe this was an error, please contact the community administrator.
            </Text>
          )}
        </PremiumCard>

        {/* Community Info (Only if approved) */}
        {user?.status === 'Approved' && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Community</Text>
            {community ? (
              <PremiumCard>
                <View style={styles.communityHeader}>
                  <View style={[styles.communityIcon, { backgroundColor: isDarkMode ? '#1E293B' : '#E3F2FD' }]}>
                    <Feather name="users" size={24} color={colors.primary} />
                  </View>
                  <View style={styles.communityInfo}>
                    <Text style={[styles.communityName, { color: colors.text }]}>{community.name}</Text>
                    <Text style={[styles.communityCategory, { color: colors.primary }]}>{community.category}</Text>
                  </View>
                </View>
                <Text style={[styles.communityDescription, { color: colors.textSecondary }]}>{community.description}</Text>
                
                <View style={[styles.communityDetailsRow, { backgroundColor: isDarkMode ? '#0F172A' : '#F8F9FA' }]}>
                  <View style={styles.detailItem}>
                    <Feather name="map-pin" size={14} color={colors.textSecondary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>{community.city || 'Global'}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Feather name="globe" size={14} color={colors.textSecondary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>{community.visibility}</Text>
                  </View>
                </View>

                <PrimaryButton title="Enter Community Portal" onPress={() => navigation.navigate('CommunityPortal')} style={{marginTop: SPACING.lg}} />
              </PremiumCard>
            ) : (
              <PremiumCard>
                <Text style={[styles.statusMessage, { color: colors.textSecondary }]}>You are not currently assigned to a community.</Text>
                <PrimaryButton title="Browse Communities" onPress={() => navigation.navigate('CommunityPortal')} style={{marginTop: SPACING.lg}} />
              </PremiumCard>
            )}
          </>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 3,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
    borderBottomWidth: 1,
  },
  appBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  companyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  iconBtn: {
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
  },
  badgeDot: { 
    position: 'absolute', 
    top: 2, 
    right: 2, 
    backgroundColor: '#E53935', 
    minWidth: 16, 
    height: 16, 
    borderRadius: 8, 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingHorizontal: 2, 
    borderWidth: 1.5, 
    borderColor: '#FFF' 
  },
  badgeDotText: { 
    color: '#FFF', 
    fontSize: 9, 
    fontWeight: 'bold' 
  },
  statusCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 1.5,
    marginBottom: SPACING.xl,
  },
  statusIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    marginBottom: SPACING.md,
  },
  statusBadgeText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
    textTransform: 'uppercase',
  },
  statusMessage: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 500,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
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
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  communityInfo: {
    flex: 1,
  },
  communityName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  communityCategory: {
    fontSize: 14,
    fontWeight: '500',
  },
  communityDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  communityDetailsRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    fontWeight: '500',
  }
});

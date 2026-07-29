import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../../theme/theme';
import { PremiumCard, EmptyState } from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { getDB } from '../../../database/db';

export default function EventsList({ navigation }) {
  const { user } = useAuth();
  const db = getDB();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('Upcoming'); // Upcoming, Registered, Past

  const loadEvents = async () => {
    try {
      const result = await db.getAllAsync(`SELECT * FROM Events WHERE communityId = ? AND status = 'Published'`, [user.communityId]);
      const myRegs = await db.getAllAsync(`SELECT * FROM EventRegistrations WHERE memberId = ? AND (status IS NULL OR status != 'Cancelled')`, [user.id]);
      const registeredIds = myRegs.map(r => r.eventId);
      
      const now = new Date();
      let processed = await Promise.all(result.map(async (e) => {
        const regs = await db.getAllAsync(`SELECT count(*) as count FROM EventRegistrations WHERE eventId = ? AND (status IS NULL OR status != 'Cancelled')`, [e.id]);
        const regCount = regs[0]?.count || 0;
        const isFull = e.maxParticipants && regCount >= e.maxParticipants;
        const isPastDeadline = e.registrationDeadline && new Date(e.registrationDeadline) < now;
        return {
          ...e,
          regCount,
          remainingSeats: e.maxParticipants ? Math.max(0, e.maxParticipants - regCount) : 'Unlimited',
          isFull,
          isPastDeadline,
          isRegistered: registeredIds.includes(e.id),
          isPast: new Date(e.date) < now
        };
      }));
      
      if (filter === 'Upcoming') {
        processed = processed.filter(e => !e.isPast);
      } else if (filter === 'Registered') {
        processed = processed.filter(e => e.isRegistered);
      } else if (filter === 'Past') {
        processed = processed.filter(e => e.isPast);
      }
      
      setEvents(processed);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadEvents);
    return unsubscribe;
  }, [navigation, filter]);

  const renderEvent = ({ item }) => (
    <TouchableOpacity onPress={() => navigation.navigate('EventDetails', { id: item.id })}>
      <PremiumCard style={styles.card}>
        {item.banner ? (
          <Image source={{ uri: item.banner }} style={styles.bannerImage} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
             <Feather name="calendar" size={40} color={COLORS.primary} />
          </View>
        )}
        <View style={styles.cardContent}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Text style={[styles.title, { flex: 1 }]}>{item.title}</Text>
            <View style={[styles.statusBadge, item.isFull ? { backgroundColor: '#FFEBEE' } : { backgroundColor: '#E8F5E9' }]}>
              <Text style={[styles.statusBadgeText, item.isFull ? { color: '#C62828' } : { color: '#2E7D32' }]}>
                {item.isFull ? 'Full' : item.isPastDeadline ? 'Closed' : 'Open'}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <Feather name="map-pin" size={14} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>{item.venue || item.meetingType}</Text>
          </View>
          <View style={styles.row}>
            <Feather name="clock" size={14} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>{new Date(item.date).toLocaleDateString()} at {item.startTime}</Text>
          </View>
          <View style={styles.row}>
            <Feather name="users" size={14} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>Remaining Seats: <Text style={{ fontWeight: 'bold', color: COLORS.primary }}>{item.remainingSeats}</Text></Text>
          </View>
          {item.isRegistered && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Registered</Text>
            </View>
          )}
        </View>
      </PremiumCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Events</Text>
        </View>
        <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreateEditEvent', { communityId: user.communityId })}>
          <Feather name="plus" size={20} color="#FFF" />
          <Text style={styles.newBtnText}>New Event</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.tabs}>
        {['Upcoming', 'Registered', 'Past'].map(t => (
          <TouchableOpacity key={t} style={[styles.tab, filter === t && styles.activeTab]} onPress={() => setFilter(t)}>
            <Text style={[styles.tabText, filter === t && styles.activeTabText]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={events}
        keyExtractor={item => item.id.toString()}
        renderItem={renderEvent}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="calendar" title={`No ${filter} Events`} message="There are no events to show." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  newBtn: { flexDirection: 'row', backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: BORDER_RADIUS.round, alignItems: 'center' },
  newBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 4, fontSize: 13 },
  tabs: { flexDirection: 'row', padding: SPACING.md, gap: SPACING.sm },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: BORDER_RADIUS.round, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  activeTab: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '600' },
  activeTabText: { color: '#FFF' },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { overflow: 'hidden', marginBottom: SPACING.md, padding: 0 },
  bannerImage: { width: '100%', height: 160 },
  imagePlaceholder: { height: 120, backgroundColor: COLORS.card, justifyContent: 'center', alignItems: 'center' },
  cardContent: { padding: SPACING.md },
  title: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  infoText: { fontSize: 14, color: COLORS.textSecondary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
  statusBadgeText: { fontSize: 11, fontWeight: 'bold' },
  badge: { position: 'absolute', bottom: 12, right: 12, backgroundColor: '#4CAF50', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' }
});

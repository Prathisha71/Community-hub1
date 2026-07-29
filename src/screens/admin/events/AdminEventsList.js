import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, EmptyState, PrimaryButton } from '../../../components';
import { getDB } from '../../../database/db';

export default function AdminEventsList({ route, navigation }) {
  const { communityId } = route.params;
  const db = getDB();
  const [events, setEvents] = useState([]);

  const loadEvents = async () => {
    try {
      const result = await db.getAllAsync(`SELECT * FROM Events WHERE communityId = ?`, [communityId]);
      setEvents(result);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadEvents);
    return unsubscribe;
  }, [navigation]);

  const renderEvent = ({ item }) => (
    <TouchableOpacity onPress={() => navigation.navigate('ManageEvent', { id: item.id })}>
      <PremiumCard style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.title}>{item.title}</Text>
          <View style={[styles.statusBadge, {backgroundColor: item.status === 'Published' ? '#E8F5E9' : (item.status === 'Cancelled' ? '#FFEBEE' : '#FFF3E0')}]}>
            <Text style={[styles.statusText, {color: item.status === 'Published' ? '#2E7D32' : (item.status === 'Cancelled' ? '#C62828' : '#EF6C00')}]}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.date}>{new Date(item.date).toLocaleDateString()} at {item.startTime}</Text>
        <View style={styles.footer}>
          <Text style={styles.venue}>{item.venue || item.meetingType}</Text>
          <Feather name="chevron-right" size={20} color={COLORS.textSecondary} />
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
        <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreateEditEvent', { communityId })}>
          <Feather name="plus" size={20} color="#FFF" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={events}
        keyExtractor={item => item.id.toString()}
        renderItem={renderEvent}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="calendar" title="No Events" message="Create the first event for this community." />}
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
  newBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 4 },
  newBtnText: { color: '#FFF', fontWeight: 'bold' },
  list: { padding: SPACING.lg },
  card: { padding: SPACING.md, marginBottom: SPACING.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: 'bold' },
  date: { fontSize: 14, color: COLORS.primary, fontWeight: '600', marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 12 },
  venue: { fontSize: 14, color: COLORS.textSecondary }
});

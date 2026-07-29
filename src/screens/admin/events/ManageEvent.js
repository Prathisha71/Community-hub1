import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, LoadingScreen, PrimaryButton, QRScannerModal } from '../../../components';
import { getDB } from '../../../database/db';

export default function ManageEvent({ route, navigation }) {
  const { id } = route.params;
  const db = getDB();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const res = await db.getAllAsync(`SELECT * FROM Events WHERE id = ?`, [id]);
      if (res.length > 0) {
        setEvent(res[0]);
      }
      
      const regs = await db.getAllAsync(`SELECT * FROM EventRegistrations WHERE eventId = ?`, [id]);
      setRegistrations(regs);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation, id]);

  const handleDelete = () => {
    const doDelete = async () => {
      await db.runAsync(`DELETE FROM Events WHERE id = ?`, [id]);
      await db.runAsync(`DELETE FROM EventRegistrations WHERE eventId = ?`, [id]);
      await db.runAsync(`DELETE FROM Attendance WHERE eventId = ?`, [id]);
      navigation.goBack();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this event and all registrations?')) doDelete();
    } else {
      Alert.alert('Delete Event', 'Are you sure you want to delete this event and all its registrations?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  const handleUpdateStatus = (memberId, currentStatus) => {
    const nextStatus = currentStatus === 'Present' ? 'Late' : (currentStatus === 'Late' ? 'Absent' : 'Present');
    const update = async () => {
      await db.runAsync(`INSERT INTO Attendance (eventId, memberId, status) VALUES (?, ?, ?)`, [id, memberId, nextStatus]);
      loadData();
    };
    update();
  };

  if (loading || !event) return <LoadingScreen />;

  const totalRegistered = registrations.length;
  const presentCount = registrations.filter(r => r.status === 'Present').length;
  const lateCount = registrations.filter(r => r.status === 'Late').length;
  const absentCount = registrations.filter(r => r.status === 'Absent' || !r.status || r.status === 'Pending').length;
  const remainingSeats = event.maxParticipants ? Math.max(0, event.maxParticipants - totalRegistered) : 'Unlimited';
  const attendancePercentage = totalRegistered > 0 ? Math.round((presentCount / totalRegistered) * 100) : 0;

  const renderRegistration = ({ item }) => (
    <View style={styles.regRow}>
      <View style={styles.regInfo}>
        <Text style={styles.regName}>{item.memberName}</Text>
        <Text style={styles.regCompany}>{item.memberCompany || 'Member'}</Text>
      </View>
      <TouchableOpacity 
        style={[styles.statusBadge, {backgroundColor: item.status === 'Present' ? '#E8F5E9' : (item.status === 'Late' ? '#FFF3E0' : '#FFEBEE')}]}
        onPress={() => handleUpdateStatus(item.memberId, item.status)}
      >
        <Text style={[styles.statusText, {color: item.status === 'Present' ? '#2E7D32' : (item.status === 'Late' ? '#E65100' : '#C62828')}]}>
          {item.status || 'Pending'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Event</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigation.navigate('CreateEditEvent', { id: event.id })} style={styles.actionBtn}>
            <Feather name="edit-2" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionBtn}>
            <Feather name="trash-2" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <PremiumCard style={styles.eventCard}>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.date}>{new Date(event.date).toLocaleDateString()} at {event.startTime}</Text>
          
          <Text style={styles.dashHeader}>Attendance Dashboard</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Registered</Text>
              <Text style={styles.statValue}>{totalRegistered}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Present</Text>
              <Text style={[styles.statValue, { color: '#2E7D32' }]}>{presentCount}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Late</Text>
              <Text style={[styles.statValue, { color: '#E65100' }]}>{lateCount}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Absent</Text>
              <Text style={[styles.statValue, { color: '#C62828' }]}>{absentCount}</Text>
            </View>
          </View>

          <View style={[styles.statsGrid, { marginTop: 8 }]}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Remaining Seats</Text>
              <Text style={styles.statValue}>{remainingSeats}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Attendance %</Text>
              <Text style={[styles.statValue, { color: COLORS.primary }]}>{attendancePercentage}%</Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.scanBtn} onPress={() => setShowScanner(true)}>
              <Feather name="maximize" size={20} color="#FFF" />
              <Text style={styles.scanBtnText}>Scan Attendance</Text>
            </TouchableOpacity>
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Registered Members (Tap status to change)</Text>
        <FlatList
          data={registrations}
          keyExtractor={item => item.id.toString()}
          renderItem={renderRegistration}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No members registered yet.</Text>}
        />
      </View>

      <QRScannerModal 
        visible={showScanner} 
        onClose={() => setShowScanner(false)}
        currentEvent={event}
        onAttendanceRecorded={loadData}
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
  headerActions: { flexDirection: 'row', gap: SPACING.sm },
  actionBtn: { padding: 8, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8 },
  content: { flex: 1, padding: SPACING.lg },
  eventCard: { padding: SPACING.md, marginBottom: SPACING.lg },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  date: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.md },
  dashHeader: { fontSize: 13, fontWeight: 'bold', color: COLORS.textSecondary, textTransform: 'uppercase', marginBottom: 8 },
  statsGrid: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, padding: 8, borderRadius: 8, alignItems: 'center' },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  statValue: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  btnRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  scanBtn: { flex: 1, flexDirection: 'row', backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 8 },
  scanBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  exportBtn: { padding: SPACING.md, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  list: { paddingBottom: SPACING.xl * 2 },
  regRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: BORDER_RADIUS.sm, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  regInfo: { flex: 1 },
  regName: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 2 },
  regCompany: { fontSize: 12, color: COLORS.textSecondary },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderHeight: 1 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, marginTop: SPACING.xl }
});

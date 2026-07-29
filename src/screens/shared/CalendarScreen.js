import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PremiumCard, EmptyState, LoadingScreen } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

export default function CalendarScreen({ navigation }) {
  const { user } = useAuth();
  const db = getDB();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split('T')[0]);

  const loadEvents = async () => {
    try {
      let result = [];
      if (user.role === 'admin') {
        result = await db.getAllAsync(`SELECT * FROM Events`);
      } else {
        result = await db.getAllAsync(`SELECT * FROM Events WHERE communityId = ?`, [user.communityId]);
      }
      setEvents(result);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadEvents);
    return unsubscribe;
  }, [navigation]);

  const changeMonth = (offset) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const getEventsForDate = (dateStr) => events.filter(e => e.date === dateStr);
  const selectedEvents = getEventsForDate(selectedDate);

  const renderCalendarDay = (day, index) => {
    if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;
    
    const dateStr = day.toISOString().split('T')[0];
    const isSelected = dateStr === selectedDate;
    const isToday = dateStr === today.toISOString().split('T')[0];
    const dayEvents = getEventsForDate(dateStr);
    
    return (
      <TouchableOpacity 
        key={index} 
        style={[styles.dayCell, isSelected && styles.selectedDayCell, isToday && !isSelected && styles.todayCell]} 
        onPress={() => setSelectedDate(dateStr)}
      >
        <Text style={[styles.dayText, isSelected && styles.selectedDayText, isToday && !isSelected && styles.todayText]}>
          {day.getDate()}
        </Text>
        {dayEvents.length > 0 && (
          <View style={styles.eventDots}>
            {dayEvents.slice(0, 3).map((e, i) => (
              <View key={i} style={[styles.eventDot, {backgroundColor: COLORS.primary}]} />
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Calendar</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.calendarCard}>
          <View style={styles.monthSelector}>
            <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.monthBtn}>
              <Feather name="chevron-left" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.monthText}>{monthNames[month]} {year}</Text>
            <TouchableOpacity onPress={() => changeMonth(1)} style={styles.monthBtn}>
              <Feather name="chevron-right" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.weekDays}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <Text key={d} style={styles.weekDayText}>{d}</Text>
            ))}
          </View>
          
          <View style={styles.daysGrid}>
            {days.map(renderCalendarDay)}
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Events on {new Date(selectedDate).toLocaleDateString()}</Text>
        
        {selectedEvents.length === 0 ? (
          <EmptyState icon="calendar" title="No Events" message="No events scheduled for this day." />
        ) : (
          selectedEvents.map(event => (
            <TouchableOpacity 
              key={event.id} 
              onPress={() => user.role === 'admin' ? navigation.navigate('ManageEvent', {id: event.id}) : navigation.navigate('EventDetails', {id: event.id})}
            >
              <PremiumCard style={styles.eventCard}>
                <View style={styles.eventCardLeft}>
                  <Text style={styles.eventTime}>{event.startTime}</Text>
                  <Text style={styles.eventEndTime}>{event.endTime}</Text>
                </View>
                <View style={styles.eventCardRight}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventVenue}>{event.venue || event.meetingType}</Text>
                  <View style={[styles.statusBadge, {backgroundColor: event.status === 'Published' ? '#E8F5E9' : '#FFF3E0'}]}>
                    <Text style={[styles.statusText, {color: event.status === 'Published' ? '#2E7D32' : '#EF6C00'}]}>{event.status}</Text>
                  </View>
                </View>
              </PremiumCard>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xl * 2 },
  calendarCard: { padding: SPACING.md, marginBottom: SPACING.xl },
  monthSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  monthBtn: { padding: 8 },
  monthText: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  weekDays: { flexDirection: 'row', marginBottom: 8 },
  weekDayText: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 'bold', color: COLORS.textSecondary },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  dayText: { fontSize: 14, color: COLORS.text },
  selectedDayCell: { backgroundColor: COLORS.primary, borderRadius: 20 },
  selectedDayText: { color: '#FFF', fontWeight: 'bold' },
  todayCell: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.primary, borderRadius: 20 },
  todayText: { color: COLORS.primary, fontWeight: 'bold' },
  eventDots: { flexDirection: 'row', position: 'absolute', bottom: 4, gap: 2 },
  eventDot: { width: 4, height: 4, borderRadius: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  eventCard: { flexDirection: 'row', padding: SPACING.md, marginBottom: SPACING.md },
  eventCardLeft: { width: 80, borderRightWidth: 1, borderRightColor: COLORS.border, paddingRight: SPACING.md, justifyContent: 'center' },
  eventTime: { fontSize: 14, fontWeight: 'bold', color: COLORS.primary, marginBottom: 4 },
  eventEndTime: { fontSize: 12, color: COLORS.textSecondary },
  eventCardRight: { flex: 1, paddingLeft: SPACING.md, justifyContent: 'center' },
  eventTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  eventVenue: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 8 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: 'bold' }
});

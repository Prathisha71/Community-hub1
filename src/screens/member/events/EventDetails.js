import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, PrimaryButton, LoadingScreen, QRCodeModal } from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { getDB } from '../../../database/db';

export default function EventDetails({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const db = getDB();
  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registrationDetails, setRegistrationDetails] = useState(null);
  const [attendanceStatus, setAttendanceStatus] = useState('Pending');
  const [registeredCount, setRegisteredCount] = useState(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadEvent = async () => {
    try {
      const res = await db.getAllAsync(`SELECT * FROM Events WHERE id = ?`, [id]);
      if (res.length > 0) {
        setEvent(res[0]);
        const regs = await db.getAllAsync(`SELECT count(*) as count FROM EventRegistrations WHERE eventId = ? AND (status IS NULL OR status != 'Cancelled')`, [id]);
        setRegisteredCount(regs[0]?.count || 0);
        
        const myReg = await db.getAllAsync(`SELECT * FROM EventRegistrations WHERE eventId = ? AND memberId = ? AND (status IS NULL OR status != 'Cancelled')`, [id, user.id]);
        if (myReg.length > 0) {
          setIsRegistered(true);
          setRegistrationDetails(myReg[0]);
          const att = await db.getAllAsync(`SELECT * FROM Attendance WHERE eventId = ? AND memberId = ?`, [id, user.id]);
          setAttendanceStatus(att.length > 0 ? att[0].status : 'Pending');
        } else {
          setIsRegistered(false);
          setRegistrationDetails(null);
          setAttendanceStatus('Pending');
        }
      }
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const handleRegister = async () => {
    if (isRegistered) {
      // Cancel Registration
      const doCancel = async () => {
        await db.runAsync(`DELETE FROM EventRegistrations WHERE eventId = ? AND memberId = ?`, [id, user.id]);
        setIsRegistered(false);
        setRegistrationDetails(null);
        setRegisteredCount(prev => Math.max(0, prev - 1));
        Alert.alert('Success', 'Registration cancelled successfully.');
      };

      if (Platform.OS === 'web') {
        if (window.confirm('Are you sure you want to cancel your event registration?')) doCancel();
      } else {
        Alert.alert('Cancel Registration', 'Are you sure you want to cancel your registration?', [
          { text: 'No', style: 'cancel' },
          { text: 'Yes, Cancel', style: 'destructive', onPress: doCancel }
        ]);
      }
    } else {
      // Register
      if (event.maxParticipants && registeredCount >= event.maxParticipants) {
        Alert.alert('Event Full', 'Maximum participant capacity has been reached.');
        return;
      }
      if (event.registrationDeadline && new Date(event.registrationDeadline) < new Date()) {
        Alert.alert('Registration Closed', 'The registration deadline for this event has passed.');
        return;
      }
      
      const qrPayload = {
        eventId: id,
        eventName: event.title,
        communityId: user.communityId,
        memberId: user.id,
        registrationId: Date.now(),
        timestamp: new Date().toISOString(),
        qrToken: `EVT-${id}-REG-${user.id}-${Math.floor(100000 + Math.random() * 900000)}`
      };
      const qrString = JSON.stringify(qrPayload);

      await db.runAsync(
        `INSERT INTO EventRegistrations (eventId, memberId, qrToken) VALUES (?, ?, ?)`, 
        [id, user.id, qrString]
      );
      
      setIsRegistered(true);
      setRegisteredCount(prev => prev + 1);
      
      // Notify
      await db.runAsync(`INSERT INTO Notifications (title, message) VALUES (?, ?)`, [
        'Registration Confirmed',
        `You have successfully registered for ${event.title}.`
      ]);

      loadEvent();
      Alert.alert('Registered Successfully', 'Your event registration is confirmed! Tap "My Event QR Code" to view your entry pass.');
    }
  };

  if (loading || !event) return <LoadingScreen />;

  const isFull = event.maxParticipants && registeredCount >= event.maxParticipants;
  const isPastDeadline = event.registrationDeadline && new Date(event.registrationDeadline) < new Date();
  const canRegister = isRegistered || (!isFull && !isPastDeadline);
  const remainingSeats = event.maxParticipants ? Math.max(0, event.maxParticipants - registeredCount) : 'Unlimited';

  let getButtonTitle = () => {
    if (isRegistered) return 'Cancel Registration';
    if (isFull) return 'Event Full';
    if (isPastDeadline) return 'Registration Closed';
    return 'Register Now';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        {isRegistered && (
          <TouchableOpacity onPress={() => setShowQRModal(true)} style={styles.qrHeaderBtn}>
            <Feather name="qr-code" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
            <Text style={styles.qrHeaderBtnText}>My Event QR Code</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.banner}>
          {event.banner ? (
            <Image source={{ uri: event.banner }} style={{ width: '100%', height: '100%', borderRadius: BORDER_RADIUS.md }} resizeMode="cover" />
          ) : (
            <Feather name="image" size={48} color={COLORS.primary} style={{opacity: 0.5}} />
          )}
        </View>
        <Text style={styles.title}>{event.title}</Text>
        
        <View style={styles.tags}>
          <View style={styles.tag}><Text style={styles.tagText}>{event.meetingType}</Text></View>
          <View style={[styles.tag, isFull ? {backgroundColor: '#FFEBEE'} : {backgroundColor: '#E8F5E9'}]}>
            <Text style={[styles.tagText, isFull ? {color: '#C62828'} : {color: '#2E7D32'}]}>
              {isFull ? 'Full' : isPastDeadline ? 'Closed' : 'Open'}
            </Text>
          </View>
        </View>

        {isRegistered && (
          <PremiumCard style={styles.regCard}>
            <View style={styles.regHeader}>
              <Feather name="check-circle" size={20} color="#2E7D32" style={{ marginRight: 8 }} />
              <Text style={styles.regTitle}>Registered Successfully</Text>
            </View>
            <View style={styles.regBody}>
              <Text style={styles.regDateText}>
                Registered: {registrationDetails?.createdAt ? new Date(registrationDetails.createdAt).toLocaleDateString() : 'Active'}
              </Text>
              <Text style={styles.attStatusText}>
                Attendance: <Text style={{ fontWeight: 'bold', color: attendanceStatus === 'Present' ? '#2E7D32' : COLORS.primary }}>{attendanceStatus}</Text>
              </Text>
            </View>
            <TouchableOpacity style={styles.viewQrBtn} onPress={() => setShowQRModal(true)}>
              <Feather name="maximize" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.viewQrBtnText}>My Event QR Code</Text>
            </TouchableOpacity>
          </PremiumCard>
        )}

        <Text style={styles.description}>{event.description}</Text>

        <PremiumCard style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Feather name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.detailText}>{new Date(event.date).toLocaleDateString()}</Text>
          </View>
          <View style={styles.detailRow}>
            <Feather name="clock" size={20} color={COLORS.primary} />
            <Text style={styles.detailText}>{event.startTime} - {event.endTime}</Text>
          </View>
          <View style={styles.detailRow}>
            <Feather name="map-pin" size={20} color={COLORS.primary} />
            <Text style={styles.detailText}>{event.venue || 'Online'}</Text>
          </View>
          {event.registrationDeadline && (
            <View style={styles.detailRow}>
              <Feather name="alert-circle" size={20} color="#E65100" />
              <Text style={[styles.detailText, { color: '#E65100', fontWeight: '600' }]}>
                Deadline: {new Date(event.registrationDeadline).toLocaleDateString()}
              </Text>
            </View>
          )}
          {event.meetingType !== 'Offline' && isRegistered && (
            <View style={styles.detailRow}>
              <Feather name="link" size={20} color={COLORS.primary} />
              <Text style={[styles.detailText, {color: COLORS.primary, textDecorationLine: 'underline'}]}>{event.meetingLink || 'Link will be provided'}</Text>
            </View>
          )}
        </PremiumCard>

        {event.speakerName && (
          <PremiumCard style={styles.speakerCard}>
            <Text style={styles.sectionTitle}>Speaker</Text>
            <View style={styles.speakerInfo}>
              <View style={styles.speakerAvatar}><Feather name="user" size={24} color={COLORS.primary} /></View>
              <View>
                <Text style={styles.speakerName}>{event.speakerName}</Text>
                <Text style={styles.speakerDesignation}>{event.speakerDesignation}</Text>
              </View>
            </View>
          </PremiumCard>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total Registered</Text>
            <Text style={styles.statValue}>{registeredCount}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Remaining Seats</Text>
            <Text style={styles.statValue}>{remainingSeats}</Text>
          </View>
        </View>

        {event.notes && (
          <View style={{marginTop: SPACING.lg}}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.description}>{event.notes}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton 
          title={getButtonTitle()} 
          onPress={handleRegister} 
          disabled={!canRegister && !isRegistered}
          style={isRegistered ? {backgroundColor: COLORS.error} : (!canRegister ? {backgroundColor: '#B0BEC5'} : {})}
        />
      </View>

      <QRCodeModal 
        visible={showQRModal} 
        onClose={() => setShowQRModal(false)}
        qrData={registrationDetails?.qrToken ? (typeof registrationDetails.qrToken === 'string' && registrationDetails.qrToken.startsWith('{') ? JSON.parse(registrationDetails.qrToken) : { qrToken: registrationDetails.qrToken }) : { qrToken: `EVT-${id}-REG-${user.id}` }}
        eventTitle={event.title}
        registrationId={registrationDetails?.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.sm,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: SPACING.xs },
  qrHeaderBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: BORDER_RADIUS.round, borderWidth: 1, borderColor: COLORS.primary },
  qrHeaderBtnText: { fontSize: 13, fontWeight: 'bold', color: COLORS.primary },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xl * 4 },
  banner: { height: 180, backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.border },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.sm },
  tags: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  tag: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  tagText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  regCard: { padding: SPACING.md, marginBottom: SPACING.lg, backgroundColor: '#E8F5E9', borderColor: '#A5D6A7', borderWidth: 1 },
  regHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xs },
  regTitle: { fontSize: 16, fontWeight: 'bold', color: '#2E7D32' },
  regBody: { marginVertical: SPACING.xs },
  regDateText: { fontSize: 13, color: COLORS.text, marginBottom: 2 },
  attStatusText: { fontSize: 13, color: COLORS.text },
  viewQrBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, paddingVertical: 10, paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md, marginTop: SPACING.sm },
  viewQrBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  description: { fontSize: 16, color: COLORS.textSecondary, lineHeight: 24, marginBottom: SPACING.lg },
  detailsCard: { padding: SPACING.md, marginBottom: SPACING.lg },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  detailText: { fontSize: 16, color: COLORS.text },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  speakerCard: { padding: SPACING.md, marginBottom: SPACING.lg },
  speakerInfo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  speakerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  speakerName: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  speakerDesignation: { fontSize: 14, color: COLORS.textSecondary },
  statsRow: { flexDirection: 'row', gap: SPACING.md },
  statBox: { flex: 1, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md, borderRadius: BORDER_RADIUS.sm, alignItems: 'center' },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
  footer: { padding: SPACING.lg, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.card }
});

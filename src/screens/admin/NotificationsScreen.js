import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SPACING } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { getDB } from '../../database/db';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const db = getDB();

  const loadNotifications = async () => {
    try {
      const result = await db.getAllAsync('SELECT * FROM Notifications ORDER BY createdAt DESC');
      setNotifications(result);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadNotifications();
    });
    return unsubscribe;
  }, [navigation]);

  const markAsRead = async (id) => {
    try {
      await db.runAsync('UPDATE Notifications SET isRead = 1 WHERE id = ?', [id]);
      loadNotifications();
    } catch(e) {
      console.error(e);
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Delete this notification?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await db.runAsync('DELETE FROM Notifications WHERE id = ?', [id]);
          loadNotifications();
        } catch(e) {
          console.error(e);
        }
      }}
    ]);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => markAsRead(item.id)} onLongPress={() => handleDelete(item.id)}>
      <PremiumCard style={[styles.card, item.isRead ? styles.cardRead : {}]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.title, item.isRead ? styles.textRead : {}]}>{item.title}</Text>
          {!item.isRead && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
      </PremiumCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{width: 60}} />
      </View>

      <FlatList
        data={notifications}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No Notifications" message="You have no new notifications." />}
      />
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
  backBtn: { width: 60, paddingVertical: 8 },
  backText: { color: COLORS.primary, fontWeight: '600', fontSize: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  list: { padding: SPACING.lg },
  card: { padding: SPACING.md },
  cardRead: { opacity: 0.7 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  title: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  textRead: { fontWeight: '500' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginLeft: SPACING.sm },
  message: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.xs, lineHeight: 20 },
  date: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'right' },
});

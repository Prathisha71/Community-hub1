import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { EmptyState, LoadingScreen } from '../../components';
import { getDB } from '../../database/db';

export default function NotificationCenter({ navigation }) {
  const db = getDB();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const res = await db.getAllAsync(`SELECT * FROM Notifications ORDER BY id DESC`);
      setNotifications(res);
      // Auto-mark notifications as read when viewed
      if (res.some(n => !n.isRead)) {
        await db.runAsync(`UPDATE Notifications SET isRead = 1`);
      }
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadNotifications);
    return unsubscribe;
  }, [navigation]);

  const markAllRead = async () => {
    await db.runAsync(`UPDATE Notifications SET isRead = 1`);
    loadNotifications();
  };

  const clearAll = () => {
    const doClear = async () => {
      await db.runAsync(`DELETE FROM Notifications`);
      loadNotifications();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete all notifications?')) doClear();
    } else {
      Alert.alert('Clear All', 'Are you sure you want to delete all notifications?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: doClear }
      ]);
    }
  };

  const renderNotification = ({ item }) => (
    <View style={[styles.notificationCard, !item.isRead && styles.unreadCard]}>
      <View style={styles.iconBox}>
        <Feather name="bell" size={20} color={COLORS.primary} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, !item.isRead && styles.unreadTitle]}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{new Date(item.createdAt).toLocaleDateString()} {new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
      </View>
      {!item.isRead && <View style={styles.unreadDot} />}
    </View>
  );

  if (loading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={markAllRead} style={styles.actionBtn}>
            <Feather name="check-circle" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={clearAll} style={styles.actionBtn}>
            <Feather name="trash-2" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={item => item.id.toString()}
        renderItem={renderNotification}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="bell-off" title="All caught up!" message="You have no new notifications." />}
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
  list: { padding: SPACING.lg },
  notificationCard: {
    flexDirection: 'row', padding: SPACING.md, backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border
  },
  unreadCard: { backgroundColor: COLORS.card, borderColor: COLORS.primary },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md },
  content: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  unreadTitle: { color: COLORS.primary },
  message: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 8, lineHeight: 20 },
  time: { fontSize: 12, color: COLORS.textSecondary },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary, alignSelf: 'center', marginLeft: 8 }
});

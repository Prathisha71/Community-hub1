import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SPACING, BORDER_RADIUS, useTheme } from '../../theme/theme';
import { PremiumCard } from '../../components';
import { useAuth } from '../../context/AuthContext';

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const { isDarkMode, toggleTheme, colors } = useTheme();
  
  const [settings, setSettings] = useState({
    pushNotifications: true,
    publicProfile: true
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmLogout = window.confirm('Are you sure you want to log out?');
      if (confirmLogout) {
        logout();
      }
    } else {
      Alert.alert('Logout', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]);
    }
  };

  const SettingRow = ({ icon, title, subtitle, value, onToggle }) => (
    <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
      <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? '#1E293B' : '#F0F4FF' }]}>
        <Feather name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
        {subtitle && <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#E0E0E0', true: colors.primary }}
        thumbColor="#FFF"
      />
    </View>
  );

  const LinkRow = ({ icon, title, onPress, destructive }) => (
    <TouchableOpacity style={[styles.settingRow, { borderBottomColor: colors.border }]} onPress={onPress}>
      <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? '#1E293B' : '#F0F4FF' }, destructive && { backgroundColor: '#FFEBEE' }]}>
        <Feather name={icon} size={20} color={destructive ? colors.danger : colors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingTitle, { color: colors.text }, destructive && { color: colors.danger }]}>{title}</Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Notifications</Text>
          <SettingRow 
            icon="bell" 
            title="Push Notifications" 
            value={settings.pushNotifications} 
            onToggle={() => toggleSetting('pushNotifications')} 
          />
        </PremiumCard>

        <PremiumCard style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Privacy</Text>
          <SettingRow 
            icon="eye" 
            title="Public Profile" 
            subtitle="Allow others to see your activity"
            value={settings.publicProfile} 
            onToggle={() => toggleSetting('publicProfile')} 
          />
        </PremiumCard>

        <PremiumCard style={[styles.card, { backgroundColor: colors.card }]}>
          <LinkRow icon="log-out" title="Logout" onPress={handleLogout} destructive />
        </PremiumCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    borderBottomWidth: 1,
  },
  backBtn: { padding: SPACING.xs },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.md, marginBottom: SPACING.lg },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: SPACING.md, marginLeft: SPACING.xs },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1 },
  settingIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md },
  settingInfo: { flex: 1, paddingRight: SPACING.md },
  settingTitle: { fontSize: 16, fontWeight: '600' },
  settingSubtitle: { fontSize: 12, marginTop: 2 },
});

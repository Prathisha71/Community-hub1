import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, InputField, LoadingScreen } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function MyProfile({ navigation }) {
  const { user, updateUser } = useAuth();
  const db = getDB();

  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    phone: '',
    password: '',
    bio: '',
    photo: null
  });
  
  const [stats, setStats] = useState({
    events: 0,
    offers: 0,
    discussions: 0,
    replies: 0
  });

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const result = await db.getAllAsync('SELECT * FROM Members WHERE id = ?', [user.id]);
      if (result.length > 0) {
        const m = result[0];
        setFormData({
          fullName: m.fullName,
          companyName: m.companyName || '',
          phone: m.phone,
          password: m.password || '',
          bio: m.bio || '',
          photo: m.photo || null
        });
      }
      
      // Load stats
      const [regs] = await db.getAllAsync(`SELECT count(*) as count FROM EventRegistrations WHERE memberId = ?`, [user.id]);
      const [discussions] = await db.getAllAsync(`SELECT count(*) as count FROM Discussions WHERE authorId = ?`, [user.id]);
      const [replies] = await db.getAllAsync(`SELECT count(*) as count FROM Replies WHERE authorId = ?`, [user.id]);
      const [offers] = await db.getAllAsync(`SELECT count(*) as count FROM Offers WHERE authorId = ?`, [user.id]);

      setStats({
        events: regs?.count || 0,
        discussions: discussions?.count || 0,
        replies: replies?.count || 0,
        offers: offers?.count || 0
      });
      
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setFormData(prev => ({ ...prev, photo: base64Image }));
    }
  };

  const handleSave = async () => {
    if (!formData.fullName || !formData.phone) {
      Alert.alert('Error', 'Name and Phone cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      // Memory DB fallback if column doesn't exist in SQL, we'll try to just update what we can.
      // But since we use memory DB mostly, it handles object assignment.
      // Wait, UPDATE Members interceptor in db.js only updates specific things. Let's add a general UPDATE Members interceptor!
      await db.runAsync(
        'UPDATE Members SET fullName=?, companyName=?, phone=?, password=?, bio=?, photo=? WHERE id=?',
        [formData.fullName, formData.companyName, formData.phone, formData.password, formData.bio, formData.photo, user.id]
      );
      
      await updateUser({
        fullName: formData.fullName,
        companyName: formData.companyName,
        photo: formData.photo
      });

      Alert.alert('Success', 'Profile updated successfully!');
      navigation.goBack();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'An error occurred while updating your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>My Profile</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.profileHeaderCard}>
          <View style={styles.avatarWrapper}>
            <TouchableOpacity onPress={pickImage} style={styles.avatarTouchable}>
              {formData.photo ? (
                <Image source={{ uri: formData.photo }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{formData.fullName ? formData.fullName.charAt(0).toUpperCase() : 'M'}</Text>
                </View>
              )}
              <View style={styles.cameraIconContainer}>
                <Feather name="camera" size={20} color="#FFF" />
              </View>
            </TouchableOpacity>
          </View>
          {formData.photo ? (
            <TouchableOpacity onPress={() => setFormData(prev => ({ ...prev, photo: null }))} style={styles.removePhotoBtn}>
              <Text style={styles.removePhotoText}>Remove Photo</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.helperText}>Tap camera to choose a new profile picture</Text>
          )}
          <Text style={styles.nameText}>{formData.fullName}</Text>
          <Text style={styles.communityText}>Community ID: {user.communityId}</Text>
        </PremiumCard>

        <PremiumCard style={styles.statsCard}>
          <Text style={styles.sectionTitle}>My Activity</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.events}</Text>
              <Text style={styles.statLabel}>Events</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.offers}</Text>
              <Text style={styles.statLabel}>Offers</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.discussions}</Text>
              <Text style={styles.statLabel}>Topics</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.replies}</Text>
              <Text style={styles.statLabel}>Replies</Text>
            </View>
          </View>
        </PremiumCard>

        <PremiumCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <InputField 
            label="Full Name" 
            value={formData.fullName} 
            onChangeText={v => setFormData(prev => ({ ...prev, fullName: v }))} 
          />
          <InputField 
            label="Bio" 
            value={formData.bio} 
            onChangeText={v => setFormData(prev => ({ ...prev, bio: v }))} 
            multiline
            placeholder="Tell us about yourself..."
          />
          <InputField 
            label="Company Name" 
            value={formData.companyName} 
            onChangeText={v => setFormData(prev => ({ ...prev, companyName: v }))} 
          />
          <InputField 
            label="Phone Number" 
            value={formData.phone} 
            onChangeText={v => setFormData(prev => ({ ...prev, phone: v }))} 
            keyboardType="phone-pad"
          />
          <InputField 
            label="Password" 
            value={formData.password} 
            onChangeText={v => setFormData(prev => ({ ...prev, password: v }))} 
            secureTextEntry
            placeholder="Enter new password"
          />
        </PremiumCard>

        <PrimaryButton 
          title={saving ? "Saving..." : "Save Profile"} 
          onPress={handleSave} 
          style={styles.saveBtn} 
          disabled={saving}
        />
      </ScrollView>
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
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  scroll: { padding: SPACING.md, paddingBottom: SPACING.xl * 3 },
  profileHeaderCard: { alignItems: 'center', padding: SPACING.xl, marginBottom: SPACING.md },
  avatarWrapper: { position: 'relative', marginBottom: SPACING.md },
  avatarTouchable: { alignItems: 'center', justifyContent: 'center' },
  avatarPlaceholder: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  avatarImage: { width: 120, height: 120, borderRadius: 60 },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: '#FFF' },
  cameraIconContainer: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#4CAF50', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  helperText: { fontSize: 13, color: COLORS.textSecondary, marginTop: SPACING.xs, marginBottom: SPACING.xs },
  removePhotoBtn: { marginTop: SPACING.xs, marginBottom: SPACING.xs, paddingVertical: 4, paddingHorizontal: 10, borderRadius: BORDER_RADIUS.md, backgroundColor: '#FFEBEE' },
  removePhotoText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  nameText: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  communityText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  statsCard: { padding: SPACING.lg, marginBottom: SPACING.lg },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  formCard: { padding: SPACING.lg, marginBottom: SPACING.lg },
  saveBtn: { marginTop: SPACING.md, height: 54, borderRadius: BORDER_RADIUS.lg }
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, InputField } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function AdminProfile({ navigation }) {
  const { user, updateUser } = useAuth();
  const db = getDB();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    profilePicture: null
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const result = await db.getAllAsync('SELECT * FROM Admin WHERE id = ?', [user.id || 1]);
      if (result.length > 0) {
        setFormData({
          name: result[0].name,
          email: result[0].email,
          phone: result[0].phone,
          password: result[0].password,
          profilePicture: result[0].profilePicture || null
        });
      }
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load profile');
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
      setFormData(prev => ({ ...prev, profilePicture: base64Image }));
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.email) {
      Alert.alert('Error', 'Name and Email are required.');
      return;
    }

    setSaving(true);
    try {
      await db.runAsync(
        'UPDATE Admin SET name = ?, email = ?, phone = ?, password = ?, profilePicture = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
        [formData.name, formData.email, formData.phone, formData.password, formData.profilePicture, user.id || 1]
      );
      
      await updateUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        profilePicture: formData.profilePicture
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Profile</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.profileHeaderCard}>
          <View style={styles.avatarWrapper}>
            <TouchableOpacity onPress={pickImage} style={styles.avatarTouchable}>
              {formData.profilePicture ? (
                <Image source={{ uri: formData.profilePicture }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{formData.name ? formData.name.charAt(0).toUpperCase() : 'A'}</Text>
                </View>
              )}
              <View style={styles.cameraIconContainer}>
                <Feather name="camera" size={20} color="#FFF" />
              </View>
            </TouchableOpacity>
          </View>
          {formData.profilePicture ? (
            <TouchableOpacity onPress={() => setFormData(prev => ({ ...prev, profilePicture: null }))} style={styles.removePhotoBtn}>
              <Text style={styles.removePhotoText}>Remove Photo</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.helperText}>Tap the image to choose a new profile picture</Text>
          )}
        </PremiumCard>

        <PremiumCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <InputField 
            label="Display Name" 
            value={formData.name} 
            onChangeText={v => setFormData(prev => ({ ...prev, name: v }))} 
            placeholder="E.g., John Doe" 
          />
          <InputField 
            label="Email Address" 
            value={formData.email} 
            onChangeText={v => setFormData(prev => ({ ...prev, email: v }))} 
            placeholder="admin@hub.com"
            keyboardType="email-address"
          />
          <InputField 
            label="Phone Number" 
            value={formData.phone} 
            onChangeText={v => setFormData(prev => ({ ...prev, phone: v }))} 
            placeholder="1234567890"
            keyboardType="phone-pad"
          />
          <InputField 
            label="Password" 
            value={formData.password} 
            onChangeText={v => setFormData(prev => ({ ...prev, password: v }))} 
            placeholder="Leave empty to keep current"
            secureTextEntry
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
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  scroll: { 
    padding: SPACING.md, 
    paddingBottom: SPACING.xl * 3,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center'
  },
  profileHeaderCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    paddingTop: SPACING.xl * 1.5,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.xl,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: SPACING.sm,
  },
  avatarTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPlaceholder: {
    width: 140, 
    height: 140, 
    borderRadius: 70, 
    backgroundColor: COLORS.primary,
    justifyContent: 'center', 
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  avatarImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    ...SHADOWS.medium,
  },
  avatarText: { fontSize: 50, fontWeight: 'bold', color: '#FFF' },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4CAF50',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
    ...SHADOWS.small,
  },
  helperText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  removePhotoBtn: {
    marginTop: SPACING.md,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#FFEBEE',
  },
  removePhotoText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  formCard: {
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  saveBtn: {
    marginTop: SPACING.md,
    height: 54,
    borderRadius: BORDER_RADIUS.lg,
  }
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, InputField } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function CreateOffer({ navigation }) {
  const { user } = useAuth();
  const db = getDB();

  const [title, setTitle] = useState('');
  const [businessName, setBusinessName] = useState(user?.companyName || '');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Services');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [saving, setSaving] = useState(false);

  const categories = [
    'Services', 'Products', 'Real Estate', 
    'Job Opening', 'Partnership', 'Other'
  ];

  const handlePost = async () => {
    if (!title || !description || !businessName) {
      if (Platform.OS === 'web') alert('Please provide a title, business name, and description.');
      else Alert.alert('Required Fields Missing', 'Please provide a title, business name, and description.');
      return;
    }
    
    setSaving(true);
    try {
      await db.runAsync(
        `INSERT INTO Offers (communityId, authorId, title, businessName, description, category, phone, address, expiryDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [user.communityId, user.id, title, businessName, description, category, phone, address, expiryDate]
      );
      
      // Also generate a notification for the community
      await db.runAsync(
        `INSERT INTO Notifications (title, message) VALUES (?, ?)`,
        [`New Business Offer in your Community`, `${businessName} posted an offer: ${title}`]
      );

      navigation.goBack();
    } catch(e) {
      console.error(e);
      if (Platform.OS === 'web') alert('Failed to create offer');
      else Alert.alert('Error', 'Failed to create offer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="x" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Business Offer</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.card}>
          <InputField 
            label="Offer Title *" 
            placeholder="E.g., 20% off Consulting Services" 
            value={title} 
            onChangeText={setTitle} 
          />
          <InputField 
            label="Business Name *" 
            placeholder="Your Company LLC" 
            value={businessName} 
            onChangeText={setBusinessName} 
          />
          
          <View style={styles.categoryWrapper}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.categoryList}>
              {categories.map(cat => (
                <TouchableOpacity 
                  key={cat} 
                  style={[styles.categoryOption, category === cat && styles.categoryOptionSelected]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.categoryOptionText, category === cat && styles.categoryOptionTextSelected]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <InputField 
            label="Description *" 
            placeholder="Describe the offer..." 
            value={description} 
            onChangeText={setDescription}
            multiline 
            numberOfLines={4}
          />
        </PremiumCard>

        <PremiumCard style={styles.card}>
          <Text style={styles.sectionTitle}>Contact & Details</Text>
          <InputField 
            label="Phone Number" 
            placeholder="Contact phone" 
            value={phone} 
            onChangeText={setPhone} 
            keyboardType="phone-pad"
          />
          <InputField 
            label="Address (Optional)" 
            placeholder="Physical location if applicable" 
            value={address} 
            onChangeText={setAddress} 
          />
          <InputField 
            label="Expiry Date (Optional)" 
            placeholder="YYYY-MM-DD" 
            value={expiryDate} 
            onChangeText={setExpiryDate} 
          />
        </PremiumCard>

        <PrimaryButton 
          title={saving ? "Publishing..." : "Publish Offer"} 
          onPress={handlePost} 
          disabled={saving} 
          style={{marginTop: SPACING.xl}} 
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
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center'
  },
  card: {
    padding: SPACING.lg,
    marginTop: SPACING.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.sm },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  categoryWrapper: { marginTop: SPACING.sm, marginBottom: SPACING.lg },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  categoryOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryOptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  categoryOptionTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});

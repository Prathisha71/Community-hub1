import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Country, State, City } from 'country-state-city';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, InputField, PremiumDropdown } from '../../components';
import { getDB } from '../../database/db';

export default function ManageCommunity({ route, navigation }) {
  const { id } = route.params || {};
  const isEditing = !!id;
  const db = getDB();

  const [formData, setFormData] = useState({
    name: '', description: '', category: 'General', country: '', state: '', city: '',
    phone: '', email: '', website: '', visibility: 'Public', status: 'Active', maxMembers: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      loadCommunity();
    }
  }, [id]);

  const loadCommunity = async () => {
    try {
      const result = await db.getAllAsync('SELECT * FROM Communities WHERE id = ?', [id]);
      if (result.length > 0) {
        setFormData({
          ...result[0],
          maxMembers: result[0].maxMembers?.toString() || ''
        });
      }
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load community details');
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCountryChange = (countryName) => {
    setFormData(prev => ({ ...prev, country: countryName, state: '', city: '' }));
  };

  const handleStateChange = (stateName) => {
    setFormData(prev => ({ ...prev, state: stateName, city: '' }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.category) {
      Alert.alert('Required Fields Missing', 'Please provide a community name and category.');
      return;
    }

    setSaving(true);
    try {
      const maxMembersInt = formData.maxMembers ? parseInt(formData.maxMembers, 10) : null;
      if (isEditing) {
        await db.runAsync(
          `UPDATE Communities SET name=?, description=?, category=?, country=?, state=?, city=?, phone=?, email=?, website=?, visibility=?, status=?, maxMembers=?, updatedAt=CURRENT_TIMESTAMP WHERE id=?`,
          [formData.name, formData.description, formData.category, formData.country, formData.state, formData.city, formData.phone, formData.email, formData.website, formData.visibility, formData.status, maxMembersInt, id]
        );
      } else {
        await db.runAsync(
          `INSERT INTO Communities (name, description, category, country, state, city, phone, email, website, visibility, status, maxMembers) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [formData.name, formData.description, formData.category, formData.country, formData.state, formData.city, formData.phone, formData.email, formData.website, formData.visibility, formData.status, maxMembersInt]
        );
      }
      navigation.goBack();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'An error occurred while saving the community.');
    } finally {
      setSaving(false);
    }
  };

  const categories = ['Fitness', 'Arts', 'Job Applicants', 'Technology', 'Education', 'Sports', 'Business', 'Other'];

  // Country, State, City Data Memos
  const countryOptions = useMemo(() => {
    return Country.getAllCountries().map(c => ({ label: c.name, value: c.name, isoCode: c.isoCode }));
  }, []);

  const stateOptions = useMemo(() => {
    if (!formData.country) return [];
    const country = countryOptions.find(c => c.value === formData.country);
    if (!country) return [];
    return State.getStatesOfCountry(country.isoCode).map(s => ({ label: s.name, value: s.name, isoCode: s.isoCode }));
  }, [formData.country, countryOptions]);

  const cityOptions = useMemo(() => {
    if (!formData.country || !formData.state) return [];
    const country = countryOptions.find(c => c.value === formData.country);
    const state = stateOptions.find(s => s.value === formData.state);
    if (!country || !state) return [];
    return City.getCitiesOfState(country.isoCode, state.isoCode).map(c => ({ label: c.name, value: c.name }));
  }, [formData.country, formData.state, countryOptions, stateOptions]);


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{isEditing ? 'Edit Community' : 'Create Community'}</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Basic Information</Text>
        <PremiumCard style={styles.cardSection}>
          <InputField label="Community Name *" value={formData.name} onChangeText={v => updateField('name', v)} placeholder="E.g., Global Developers" />
          <InputField label="Description" value={formData.description} onChangeText={v => updateField('description', v)} multiline placeholder="What is this community about?" />
          
          <View style={styles.categoryWrapper}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.categoryList}>
              {categories.map(cat => (
                <TouchableOpacity 
                  key={cat} 
                  style={[styles.categoryOption, formData.category === cat && styles.categoryOptionSelected]}
                  onPress={() => updateField('category', cat)}
                >
                  <Text style={[styles.categoryOptionText, formData.category === cat && styles.categoryOptionTextSelected]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Location Details</Text>
        <PremiumCard style={styles.cardSection}>
          <PremiumDropdown 
            label="Country" 
            value={formData.country} 
            options={countryOptions} 
            onSelect={handleCountryChange} 
            placeholder="Select a country" 
          />
          <View style={styles.row}>
            <View style={{flex: 1, marginRight: SPACING.md}}>
              <PremiumDropdown 
                label="State / Province" 
                value={formData.state} 
                options={stateOptions} 
                onSelect={handleStateChange} 
                placeholder="Select state" 
                disabled={!formData.country}
              />
            </View>
            <View style={{flex: 1}}>
              <PremiumDropdown 
                label="City" 
                value={formData.city} 
                options={cityOptions} 
                onSelect={v => updateField('city', v)} 
                placeholder="Select city" 
                disabled={!formData.state}
              />
            </View>
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Contact & Settings</Text>
        <PremiumCard style={styles.cardSection}>
          <InputField label="Contact Phone" value={formData.phone} onChangeText={v => updateField('phone', v)} keyboardType="phone-pad" placeholder="+1 234 567 8900" />
          <InputField label="Contact Email" value={formData.email} onChangeText={v => updateField('email', v)} keyboardType="email-address" placeholder="contact@community.com" />
          <InputField label="Max Members Limit (Optional)" value={formData.maxMembers} onChangeText={v => updateField('maxMembers', v)} keyboardType="number-pad" placeholder="Leave blank for unlimited" />

          <View style={styles.statusRow}>
            <View>
              <Text style={styles.label}>Community Status</Text>
              <Text style={styles.statusHint}>{formData.status === 'Active' ? 'Members can join and interact.' : 'Community is hidden and disabled.'}</Text>
            </View>
            <TouchableOpacity 
              style={[styles.toggleBtn, formData.status === 'Active' ? styles.toggleBtnActive : styles.toggleBtnDisabled]}
              onPress={() => updateField('status', formData.status === 'Active' ? 'Disabled' : 'Active')}
            >
              <Text style={[styles.toggleBtnText, formData.status === 'Active' ? styles.toggleBtnTextActive : styles.toggleBtnTextDisabled]}>
                {formData.status}
              </Text>
            </TouchableOpacity>
          </View>
        </PremiumCard>

        <PrimaryButton 
          title={saving ? "Saving..." : "Save Community"} 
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
    maxWidth: 800, // Responsive layout
    width: '100%',
    alignSelf: 'center'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  cardSection: {
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  categoryWrapper: { marginTop: SPACING.sm, marginBottom: SPACING.sm },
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
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statusHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    maxWidth: 200,
  },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
  },
  toggleBtnActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  toggleBtnDisabled: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  toggleBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  toggleBtnTextActive: { color: '#2E7D32' },
  toggleBtnTextDisabled: { color: '#C62828' },
  saveBtn: {
    marginTop: SPACING.xl,
    height: 54,
    borderRadius: BORDER_RADIUS.lg,
  }
});

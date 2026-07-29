import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, InputField } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function MemberRegistration({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [referencePhone, setReferencePhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [communityId, setCommunityId] = useState('');
  
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(false);

  const { registerMember } = useAuth();
  const db = getDB();

  useEffect(() => {
    loadCommunities();
  }, []);

  const loadCommunities = async () => {
    try {
      const result = await db.getAllAsync('SELECT id, name FROM Communities WHERE status = ?', ['Active']);
      setCommunities(result);
    } catch(e) {
      console.error(e);
    }
  };

  const handleRegister = async () => {
    if (!fullName || !phone || !companyName || !password || !confirmPassword || !communityId) {
      if (Platform.OS === 'web') alert('Please fill in all required fields');
      else Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    if (password !== confirmPassword) {
      if (Platform.OS === 'web') alert('Passwords do not match');
      else Alert.alert('Error', 'Passwords do not match');
      return;
    }
    
    setLoading(true);
    const result = await registerMember({
      fullName, phone, companyName, communityId: parseInt(communityId), referencePhone, password
    });
    setLoading(false);
    
    if (result.success) {
      navigation.navigate('RegistrationSuccess');
    } else {
      if (Platform.OS === 'web') alert(result.message);
      else Alert.alert('Error', result.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.formContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Join CommunityHub</Text>
            <Text style={styles.subtitle}>Create your member account</Text>
          </View>

          <PremiumCard>
            <InputField label="Full Name *" placeholder="John Doe" value={fullName} onChangeText={setFullName} />
            <InputField label="Phone Number *" placeholder="+1 234 567 8900" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <InputField label="Company Name *" placeholder="Acme Corp" value={companyName} onChangeText={setCompanyName} />
            
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Select Community *</Text>
              {communities.length > 0 ? (
                <View style={styles.communityList}>
                  {communities.map(c => (
                    <TouchableOpacity 
                      key={c.id} 
                      style={[
                        styles.communityOption, 
                        communityId === c.id.toString() && styles.communityOptionSelected
                      ]}
                      onPress={() => setCommunityId(c.id.toString())}
                    >
                      <Text style={[
                        styles.communityOptionText,
                        communityId === c.id.toString() && styles.communityOptionTextSelected
                      ]}>{c.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <Text style={styles.helperText}>No communities available.</Text>
              )}
            </View>

            <InputField label="Reference Person Phone (Optional)" placeholder="+1 987 654 3210" value={referencePhone} onChangeText={setReferencePhone} keyboardType="phone-pad" />
            <InputField label="Password *" placeholder="••••••••" value={password} onChangeText={setPassword} secureTextEntry />
            <InputField label="Confirm Password *" placeholder="••••••••" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
            
            <PrimaryButton title="Register" onPress={handleRegister} loading={loading} style={styles.registerButton} />

            <View style={styles.switchContainer}>
              <Text style={styles.switchText}>Already have an account? </Text>
              <Text style={styles.switchLink} onPress={() => navigation.navigate('MemberLogin')}>Sign In</Text>
            </View>
          </PremiumCard>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, padding: SPACING.lg, paddingVertical: SPACING.xl },
  formContainer: { width: '100%', maxWidth: 450, alignSelf: 'center' },
  header: { marginBottom: SPACING.xl, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.primary, marginBottom: SPACING.xs },
  subtitle: { fontSize: 16, color: COLORS.textSecondary },
  registerButton: { marginTop: SPACING.md },
  switchContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg },
  switchText: { color: COLORS.textSecondary },
  switchLink: { color: COLORS.primary, fontWeight: 'bold' },
  pickerContainer: { marginVertical: SPACING.sm },
  label: { fontSize: 14, fontWeight: '500', color: COLORS.text, marginBottom: SPACING.xs },
  helperText: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, fontStyle: 'italic' },
  communityList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  communityOption: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  communityOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  communityOptionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  communityOptionTextSelected: {
    color: COLORS.card,
    fontWeight: 'bold',
  }
});

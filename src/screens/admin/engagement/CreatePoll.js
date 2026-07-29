import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../../theme/theme';
import { PremiumCard, PrimaryButton, InputField } from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { getDB } from '../../../database/db';

export default function CreatePoll({ route, navigation }) {
  const { communityId } = route.params;
  const { user } = useAuth();
  const db = getDB();

  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [pollType, setPollType] = useState('Single Choice');
  const [options, setOptions] = useState(['', '']);
  const [saving, setSaving] = useState(false);

  const pollTypes = ['Single Choice', 'Multiple Choice', 'Yes / No'];

  const addOption = () => {
    setOptions([...options, '']);
  };

  const updateOption = (text, index) => {
    const newOptions = [...options];
    newOptions[index] = text;
    setOptions(newOptions);
  };

  const removeOption = (index) => {
    if (options.length <= 2) return;
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  };

  const handlePost = async () => {
    if (!question) {
      Alert.alert('Required Fields Missing', 'Please provide a question.');
      return;
    }

    let finalOptions = options;
    if (pollType === 'Yes / No') {
      finalOptions = ['Yes', 'No'];
    } else {
      finalOptions = options.filter(o => o.trim() !== '');
      if (finalOptions.length < 2) {
        Alert.alert('Error', 'Please provide at least 2 options.');
        return;
      }
    }
    
    setSaving(true);
    try {
      // Memory db hack: runAsync returns the inserted poll ID.
      // SQLite returns insertId in resultSet.
      const res = await db.runAsync(
        `INSERT INTO Polls (communityId, adminId, question, description, pollType, isClosed) VALUES (?, ?, ?, ?, ?, 0)`,
        [communityId, user.id, question, description, pollType]
      );
      
      // Handle memory db vs real sqlite difference
      let pollId = res?.lastInsertRowId || res?.insertId;

      if (!pollId) {
        // Fallback for memory db hack if not returning
        const polls = await db.getAllAsync('SELECT count(*) as c FROM Polls');
        pollId = polls[0].c;
      }

      for (const optText of finalOptions) {
        await db.runAsync(`INSERT INTO PollOptions (pollId, optionText) VALUES (?, ?)`, [pollId, optText]);
      }
      
      await db.runAsync(
        `INSERT INTO Notifications (title, message) VALUES (?, ?)`,
        [`New Poll Published`, `An administrator posted a new poll: ${question}`]
      );

      navigation.goBack();
    } catch(e) {
      console.error(e);
      Alert.alert('Error', 'Failed to create poll');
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
        <Text style={styles.title}>Create Poll</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.card}>
          <InputField 
            label="Question *" 
            placeholder="What do you want to ask?" 
            value={question} 
            onChangeText={setQuestion} 
          />
          
          <View style={styles.categoryWrapper}>
            <Text style={styles.label}>Poll Type *</Text>
            <View style={styles.categoryList}>
              {pollTypes.map(type => (
                <TouchableOpacity 
                  key={type} 
                  style={[styles.categoryOption, pollType === type && styles.categoryOptionSelected]}
                  onPress={() => setPollType(type)}
                >
                  <Text style={[styles.categoryOptionText, pollType === type && styles.categoryOptionTextSelected]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <InputField 
            label="Description (Optional)" 
            placeholder="Add context to your question..." 
            value={description} 
            onChangeText={setDescription}
            multiline 
            numberOfLines={3}
          />
        </PremiumCard>

        {pollType !== 'Yes / No' && (
          <PremiumCard style={styles.card}>
            <Text style={styles.sectionTitle}>Options</Text>
            {options.map((opt, index) => (
              <View key={index} style={styles.optionRow}>
                <TextInput
                  style={styles.optionInput}
                  placeholder={`Option ${index + 1}`}
                  value={opt}
                  onChangeText={(text) => updateOption(text, index)}
                  placeholderTextColor={COLORS.textSecondary}
                />
                {options.length > 2 && (
                  <TouchableOpacity onPress={() => removeOption(index)} style={styles.removeBtn}>
                    <Feather name="trash-2" size={20} color="#E53935" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            
            <TouchableOpacity style={styles.addOptionBtn} onPress={addOption}>
              <Feather name="plus" size={16} color={COLORS.primary} style={{marginRight: 6}} />
              <Text style={styles.addOptionText}>Add Option</Text>
            </TouchableOpacity>
          </PremiumCard>
        )}

        <PrimaryButton 
          title={saving ? "Publishing..." : "Publish Poll"} 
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
  card: { padding: SPACING.lg, marginTop: SPACING.md },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  categoryWrapper: { marginTop: SPACING.sm, marginBottom: SPACING.lg },
  categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  categoryOption: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: BORDER_RADIUS.round, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  categoryOptionSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryOptionText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  categoryOptionTextSelected: { color: '#FFF', fontWeight: 'bold' },
  
  optionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  optionInput: {
    flex: 1,
    height: 45,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.card,
    outlineStyle: 'none'
  },
  removeBtn: { padding: SPACING.sm, marginLeft: SPACING.sm },
  addOptionBtn: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm, alignSelf: 'flex-start', padding: SPACING.sm },
  addOptionText: { color: COLORS.primary, fontWeight: '600', fontSize: 14 }
});

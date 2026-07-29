import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ScrollView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, PrimaryButton, EmptyState } from '../../components';
import { getDB } from '../../database/db';

export default function CommunitiesList({ navigation }) {
  const [communities, setCommunities] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const db = getDB();

  const loadCommunities = async () => {
    try {
      const result = await db.getAllAsync('SELECT * FROM Communities ORDER BY createdAt DESC');
      setCommunities(result);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCommunities();
    });
    return unsubscribe;
  }, [navigation]);

  const handleDelete = (id) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to delete this community? This action cannot be undone.');
      if (confirmed) {
        db.runAsync('DELETE FROM Communities WHERE id = ?', [id])
          .then(() => loadCommunities())
          .catch(() => Alert.alert('Error', 'Failed to delete community'));
      }
    } else {
      Alert.alert('Delete Community', 'Are you sure you want to delete this community? This action cannot be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await db.runAsync('DELETE FROM Communities WHERE id = ?', [id]);
            loadCommunities();
          } catch(e) {
            Alert.alert('Error', 'Failed to delete community');
          }
        }}
      ]);
    }
  };

  const getCategoryIcon = (category) => {
    const cat = (category || '').toLowerCase();
    if (cat.includes('fitness')) return 'activity';
    if (cat.includes('arts')) return 'pen-tool';
    if (cat.includes('job') || cat.includes('work')) return 'briefcase';
    if (cat.includes('tech')) return 'cpu';
    if (cat.includes('edu')) return 'book-open';
    if (cat.includes('sport')) return 'target';
    if (cat.includes('busin')) return 'trending-up';
    return 'globe'; // fallback
  };

  // Derive unique categories from existing data + predefined defaults
  const uniqueCategories = ['All', ...new Set(communities.map(c => c.category || 'Uncategorized'))];

  const filteredCommunities = selectedCategory === 'All' 
    ? communities 
    : communities.filter(c => (c.category || 'Uncategorized') === selectedCategory);

  const renderItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Feather name={getCategoryIcon(item.category)} size={24} color={COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.communityName}>{item.name}</Text>
            <Text style={styles.category}>{item.category || 'Uncategorized'}</Text>
          </View>
          <View style={[styles.statusBadge, item.status === 'Active' ? styles.statusActive : styles.statusDisabled]}>
            <Text style={[styles.statusText, item.status === 'Active' ? styles.statusTextActive : styles.statusTextDisabled]}>
              {item.status}
            </Text>
          </View>
        </View>
        
        {item.description ? (
          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        ) : null}

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('ManageCommunity', { id: item.id })}>
            <Feather name="edit-2" size={18} color={COLORS.primary} />
            <Text style={styles.iconBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, styles.deleteBtn]} onPress={() => handleDelete(item.id)}>
            <Feather name="trash-2" size={18} color={COLORS.danger} />
            <Text style={[styles.iconBtnText, { color: COLORS.danger }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Communities</Text>
        <PrimaryButton 
          title="+ Create New" 
          onPress={() => navigation.navigate('ManageCommunity')} 
          style={styles.createBtn}
        />
      </View>

      <View style={styles.contentWrapper}>
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {uniqueCategories.map(cat => (
              <TouchableOpacity 
                key={cat} 
                style={[styles.filterChip, selectedCategory === cat && styles.filterChipSelected]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.filterText, selectedCategory === cat && styles.filterTextSelected]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <FlatList
          data={filteredCommunities}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<EmptyState title="No Communities" message="No communities found in this category." />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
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
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  exportBtn: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    borderRadius: BORDER_RADIUS.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createBtn: {
    height: 40,
    marginVertical: 0,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.round,
  },
  contentWrapper: {
    flex: 1,
    maxWidth: 1200, // Responsive wrapper
    width: '100%',
    alignSelf: 'center',
  },
  filterContainer: {
    backgroundColor: COLORS.card,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterScroll: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 3,
  },
  cardWrapper: {
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.small,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  cardInfo: {
    flex: 1,
  },
  communityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  category: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
  },
  statusActive: {
    backgroundColor: '#E8F5E9',
  },
  statusDisabled: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusTextActive: {
    color: '#2E7D32',
  },
  statusTextDisabled: {
    color: '#C62828',
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.md,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  deleteBtn: {
    backgroundColor: '#FFEBEE',
  },
  iconBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  }
});

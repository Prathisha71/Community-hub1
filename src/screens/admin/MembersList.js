import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { getDB } from '../../database/db';

export default function MembersList({ navigation }) {
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [search, setSearch] = useState('');
  
  // Category state
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const db = getDB();
  const flatListRef = useRef(null);

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const loadMembers = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT m.*, c.category as communityCategory, c.name as communityName 
        FROM Members m 
        LEFT JOIN Communities c ON m.communityId = c.id 
        WHERE m.status != 'Pending'
      `);
      setMembers(result);
      
      const uniqueCats = ['All', ...new Set(result.map(m => m.communityCategory).filter(Boolean))];
      setCategories(uniqueCats);

      applyFilters(result, search, selectedCategory);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadMembers();
    });
    return unsubscribe;
  }, [navigation]);

  const applyFilters = (data, searchText, category) => {
    let result = [...data];
    
    // Category Filter
    if (category !== 'All') {
      result = result.filter(m => m.communityCategory === category);
    }

    // Search Filter
    if (searchText) {
      const lower = searchText.toLowerCase();
      result = result.filter(m => 
        (m.fullName && m.fullName.toLowerCase().includes(lower)) || 
        (m.phone && m.phone.includes(searchText)) ||
        (m.companyName && m.companyName.toLowerCase().includes(lower))
      );
    }
    
    // Sort A-Z
    result.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
    setFilteredMembers(result);
  };

  useEffect(() => {
    applyFilters(members, search, selectedCategory);
  }, [search, selectedCategory]);

  const scrollToLetter = (letter) => {
    const index = filteredMembers.findIndex(m => m.fullName && m.fullName.toUpperCase().startsWith(letter));
    if (index !== -1 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => navigation.navigate('MemberProfile', { id: item.id })}>
      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.fullName ? item.fullName.charAt(0).toUpperCase() : 'M'}</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.name}>{item.fullName || 'Unknown Member'}</Text>
              <Text style={styles.company}>{item.companyName || 'No Company'} • {item.communityName || 'Unassigned'}</Text>
            </View>
            <View style={[styles.statusBadge, item.status === 'Approved' ? styles.statusActive : styles.statusSuspended]}>
              <Text style={[styles.statusText, item.status === 'Approved' ? styles.statusTextActive : styles.statusTextSuspended]}>
                {item.status}
              </Text>
            </View>
          </View>
          <View style={styles.contactRow}>
            <View style={styles.contactItem}>
              <Feather name="phone" size={14} color={COLORS.textSecondary} />
              <Text style={styles.contactText}>{item.phone}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.border} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Directory</Text>
      </View>

      <View style={styles.contentWrapper}>
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <Feather name="search" size={20} color={COLORS.textSecondary} />
            <TextInput 
              style={styles.searchInput}
              placeholder="Search members, companies, or phones..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor={COLORS.textSecondary}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Feather name="x-circle" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Tabs */}
        <View style={styles.categoryContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryTabs}>
            {categories.map(cat => (
              <TouchableOpacity 
                key={cat} 
                style={[styles.categoryTab, selectedCategory === cat && styles.categoryTabActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.categoryTabText, selectedCategory === cat && styles.categoryTabTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.listArea}>
          <FlatList
            ref={flatListRef}
            data={filteredMembers}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<EmptyState title="No Members Found" message="Try adjusting your filters or search query." />}
            onScrollToIndexFailed={info => {
              const wait = new Promise(resolve => setTimeout(resolve, 500));
              wait.then(() => {
                flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
              });
            }}
          />

          {/* A-Z Scroller */}
          {filteredMembers.length > 0 && (
            <View style={styles.azScroller}>
              {alphabet.map(letter => (
                <TouchableOpacity 
                  key={letter} 
                  onPress={() => scrollToLetter(letter)}
                  style={styles.azLetterBtn}
                >
                  <Text style={styles.azLetterText}>{letter}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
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
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    gap: 4
  },
  exportText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14
  },
  contentWrapper: {
    flex: 1,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  searchContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    height: 50,
    ...SHADOWS.light,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: SPACING.sm,
    fontSize: 16,
    color: COLORS.text,
    outlineStyle: Platform.OS === 'web' ? 'none' : undefined,
  },
  categoryContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  categoryTabs: {
    gap: SPACING.sm,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryTabTextActive: {
    color: '#FFF',
  },
  listArea: {
    flex: 1,
    flexDirection: 'row',
  },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3, paddingRight: SPACING.xl * 2 },
  cardWrapper: { marginBottom: SPACING.md },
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
    ...SHADOWS.small,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  cardInfo: { flex: 1, paddingRight: SPACING.sm },
  name: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  company: { fontSize: 14, color: COLORS.primary, fontWeight: '500' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.round,
  },
  statusActive: { backgroundColor: '#E8F5E9' },
  statusSuspended: { backgroundColor: '#FFEBEE' },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  statusTextActive: { color: '#2E7D32' },
  statusTextSuspended: { color: '#C62828' },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  azScroller: {
    position: 'absolute',
    right: 5,
    top: 20,
    bottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    width: 30,
    backgroundColor: COLORS.card,
    borderRadius: 15,
    paddingVertical: 10,
    ...SHADOWS.small,
  },
  azLetterBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  azLetterText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.primary,
  }
});

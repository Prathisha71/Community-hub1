import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard, EmptyState } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function OffersList({ navigation }) {
  const { user } = useAuth();
  const db = getDB();

  const [offers, setOffers] = useState([]);
  const [filteredOffers, setFilteredOffers] = useState([]);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState(['All', 'Services', 'Products', 'Real Estate', 'Job Opening', 'Partnership', 'Other']);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const loadOffers = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT o.*, m.fullName as authorName
        FROM Offers o
        LEFT JOIN Members m ON o.authorId = m.id
        WHERE o.communityId = ?
        ORDER BY o.createdAt DESC
      `, [user.communityId]);
      
      setOffers(result);
      applyFilters(result, search, selectedCategory);
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadOffers();
    });
    return unsubscribe;
  }, [navigation]);

  const applyFilters = (data, searchText, category) => {
    let result = [...data];
    if (category !== 'All') {
      result = result.filter(o => o.category === category);
    }
    if (searchText && searchText.trim()) {
      const lower = searchText.toLowerCase().trim();
      result = result.filter(o => 
        (o.title && o.title.toLowerCase().includes(lower)) || 
        (o.businessName && o.businessName.toLowerCase().includes(lower)) ||
        (o.description && o.description.toLowerCase().includes(lower)) ||
        (o.category && o.category.toLowerCase().includes(lower)) ||
        (o.phone && o.phone.toLowerCase().includes(lower))
      );
    }
    setFilteredOffers(result);
  };

  useEffect(() => {
    applyFilters(offers, search, selectedCategory);
  }, [search, selectedCategory]);

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => navigation.navigate('OfferDetails', { id: item.id })}>
      <PremiumCard style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.businessName}>{item.businessName}</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        </View>

        <Text style={styles.offerTitle}>{item.title}</Text>
        <Text style={styles.offerDesc} numberOfLines={3}>{item.description}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Feather name="user" size={14} color={COLORS.textSecondary} />
            <Text style={styles.footerText}>{item.authorName}</Text>
          </View>
          {item.phone ? (
            <View style={styles.footerItem}>
              <Feather name="phone" size={14} color={COLORS.primary} />
              <Text style={styles.footerText}>{item.phone}</Text>
            </View>
          ) : null}
          {item.expiryDate ? (
            <View style={styles.footerItem}>
              <Feather name="calendar" size={14} color={COLORS.textSecondary} />
              <Text style={styles.footerText}>Exp: {item.expiryDate}</Text>
            </View>
          ) : null}
        </View>
      </PremiumCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Business Offers</Text>
        </View>
        <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreateOffer')}>
          <Feather name="plus" size={20} color="#FFF" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Feather name="search" size={20} color={COLORS.textSecondary} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search title, business, phone..."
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

      <FlatList
        data={filteredOffers}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            icon="search" 
            title="No matching offers found" 
            message={search ? `No offers matched "${search}". Try another keyword.` : "No offers available in this category yet."} 
          />
        }
      />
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
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: SPACING.sm, padding: SPACING.xs },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  newBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    alignItems: 'center',
  },
  newBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 6 },
  searchContainer: { padding: SPACING.lg, paddingBottom: SPACING.sm },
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
  categoryContainer: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  categoryTabs: { gap: SPACING.sm },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryTabText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  categoryTabTextActive: { color: '#FFF' },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  businessName: { fontWeight: 'bold', color: COLORS.primary, fontSize: 14, textTransform: 'uppercase' },
  categoryBadge: { backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  categoryBadgeText: { color: COLORS.primary, fontSize: 11, fontWeight: 'bold' },
  offerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 6 },
  offerDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: SPACING.md },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SPACING.sm },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' }
});

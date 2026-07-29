import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function GlobalSearch({ navigation }) {
  const { user } = useAuth();
  const db = getDB();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const performSearch = async (text) => {
    setQuery(text);
    if (!text.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const lowerQuery = text.toLowerCase();
      let combined = [];

      // If member, only search within their community
      const isMember = user.role !== 'admin';
      const cId = user.communityId;

      // 1. Communities
      const communities = await db.getAllAsync('SELECT * FROM Communities');
      communities.filter(c => c.name.toLowerCase().includes(lowerQuery) || (c.description && c.description.toLowerCase().includes(lowerQuery)))
        .forEach(c => combined.push({ ...c, searchType: 'Community', icon: 'users', route: 'ManageCommunity' }));

      // 2. Members
      const members = await db.getAllAsync('SELECT * FROM Members');
      members.filter(m => (!isMember || m.communityId === cId) && (m.fullName.toLowerCase().includes(lowerQuery) || (m.companyName && m.companyName.toLowerCase().includes(lowerQuery))))
        .forEach(m => combined.push({ ...m, title: m.fullName, searchType: 'Member', icon: 'user', route: 'MemberProfile' }));

      // 3. Events
      const events = await db.getAllAsync(isMember ? `SELECT * FROM Events WHERE communityId = ${cId}` : `SELECT * FROM Events`);
      events.filter(e => (!isMember || e.communityId === cId) && (e.title.toLowerCase().includes(lowerQuery)))
        .forEach(e => combined.push({ ...e, searchType: 'Event', icon: 'calendar', route: isMember ? 'EventDetails' : 'ManageEvent' }));

      // 4. Discussions
      const discussions = await db.getAllAsync(isMember ? `SELECT * FROM Discussions WHERE communityId = ${cId}` : `SELECT * FROM Discussions WHERE id > 0`);
      discussions.filter(d => (!isMember || d.communityId === cId) && (d.title.toLowerCase().includes(lowerQuery)))
        .forEach(d => combined.push({ ...d, searchType: 'Discussion', icon: 'message-square', route: 'DiscussionDetails' })); // Route might need adjustment based on admin/member

      // 5. Offers
      const offers = await db.getAllAsync(isMember ? `SELECT * FROM Offers WHERE communityId = ${cId}` : `SELECT * FROM Offers WHERE id > 0`);
      offers.filter(o => (!isMember || o.communityId === cId) && (o.title.toLowerCase().includes(lowerQuery)))
        .forEach(o => combined.push({ ...o, searchType: 'Offer', icon: 'tag', route: 'OfferDetails' })); // Route might need adjustment

      setResults(combined);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (item) => {
    // Basic routing logic
    if (item.searchType === 'Community') {
      if (user.role === 'admin') navigation.navigate('ManageCommunity', { id: item.id });
    } else if (item.searchType === 'Member') {
      navigation.navigate('MemberProfile', { id: item.id });
    } else if (item.searchType === 'Event') {
      if (user.role === 'admin') navigation.navigate('ManageEvent', { id: item.id });
      else navigation.navigate('EventDetails', { id: item.id });
    } else {
      // Fallback for discussions/offers if we don't have direct details screens in root
      Alert.alert('Info', `Navigating to ${item.searchType}: ${item.title}`);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.resultItem} onPress={() => handleNavigate(item)}>
      <View style={styles.iconBox}>
        <Feather name={item.icon} size={20} color={COLORS.primary} />
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultTitle}>{item.title || item.name}</Text>
        <Text style={styles.resultType}>{item.searchType}</Text>
      </View>
      <Feather name="chevron-right" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Feather name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search everything..."
            value={query}
            onChangeText={performSearch}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => performSearch('')}>
              <Feather name="x" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item, index) => `${item.searchType}-${item.id}-${index}`}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="search" size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>{query ? 'No results found' : 'Type to start searching'}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingTop: SPACING.xl * 1.5, paddingBottom: SPACING.md,
    backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: SPACING.xs, marginRight: SPACING.sm },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md, height: 44, borderRadius: BORDER_RADIUS.round, gap: SPACING.sm
  },
  searchInput: { flex: 1, fontSize: 16, color: COLORS.text, height: '100%' },
  list: { padding: SPACING.lg },
  resultItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border
  },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md },
  resultContent: { flex: 1 },
  resultTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  resultType: { fontSize: 12, color: COLORS.textSecondary },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: SPACING.xl * 2 },
  emptyText: { marginTop: SPACING.md, fontSize: 16, color: COLORS.textSecondary }
});

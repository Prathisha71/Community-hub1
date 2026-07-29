import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../theme/theme';
import { PremiumCard } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getDB } from '../../database/db';

export default function OfferDetails({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const db = getDB();

  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOffer = async () => {
    try {
      const result = await db.getAllAsync(`
        SELECT o.*, m.fullName as authorName
        FROM Offers o
        LEFT JOIN Members m ON o.authorId = m.id
        WHERE o.id = ?
      `, [id]);
      
      if (result.length > 0) {
        setOffer(result[0]);
      } else {
        if (Platform.OS === 'web') alert('Offer not found');
        else Alert.alert('Error', 'Offer not found');
        navigation.goBack();
      }
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffer();
  }, [id]);

  const handleDelete = () => {
    const doDelete = async () => {
      try {
        await db.runAsync('DELETE FROM Offers WHERE id = ?', [id]);
        navigation.goBack();
      } catch(e) {
        console.error(e);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this offer?')) doDelete();
    } else {
      Alert.alert('Delete Offer', 'Are you sure you want to delete this offer?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  if (loading || !offer) {
    return <View style={styles.container} />;
  }

  const isOwner = user.id === offer.authorId || user.role === 'admin';

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Offer Details</Text>
        {isOwner ? (
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Feather name="trash-2" size={20} color="#E53935" />
          </TouchableOpacity>
        ) : (
          <View style={{width: 40}} />
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PremiumCard style={styles.card}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{offer.category}</Text>
          </View>
          
          <Text style={styles.title}>{offer.title}</Text>
          <Text style={styles.businessName}>{offer.businessName}</Text>
          
          <View style={styles.divider} />
          
          <Text style={styles.description}>{offer.description}</Text>

          <View style={styles.detailsBox}>
            <Text style={styles.detailsTitle}>Contact Information</Text>
            
            <View style={styles.detailRow}>
              <Feather name="user" size={18} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>Posted by: <Text style={{fontWeight: 'bold'}}>{offer.authorName}</Text></Text>
            </View>

            {offer.phone ? (
              <View style={styles.detailRow}>
                <Feather name="phone" size={18} color={COLORS.textSecondary} />
                <Text style={styles.detailText}>{offer.phone}</Text>
              </View>
            ) : null}

            {offer.address ? (
              <View style={styles.detailRow}>
                <Feather name="map-pin" size={18} color={COLORS.textSecondary} />
                <Text style={styles.detailText}>{offer.address}</Text>
              </View>
            ) : null}

            {offer.expiryDate ? (
              <View style={styles.detailRow}>
                <Feather name="calendar" size={18} color={COLORS.textSecondary} />
                <Text style={styles.detailText}>Expires: {offer.expiryDate}</Text>
              </View>
            ) : null}
          </View>
        </PremiumCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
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
  deleteBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  scroll: { padding: SPACING.md, paddingBottom: SPACING.xl * 3 },
  card: { padding: SPACING.lg, marginBottom: SPACING.lg },
  categoryBadge: { 
    alignSelf: 'flex-start', backgroundColor: '#E3F2FD', 
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginBottom: SPACING.md 
  },
  categoryBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  businessName: { fontSize: 16, color: COLORS.primary, fontWeight: '600', textTransform: 'uppercase' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.lg },
  description: { fontSize: 16, color: COLORS.text, lineHeight: 26, marginBottom: SPACING.xl },
  detailsBox: {
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailsTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  detailText: { fontSize: 15, color: COLORS.text, marginLeft: SPACING.sm }
});

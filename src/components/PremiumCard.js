import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BORDER_RADIUS, SHADOWS, SPACING, useTheme } from '../theme/theme';

export const PremiumCard = ({ children, style }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card }, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    ...SHADOWS.medium,
  },
});

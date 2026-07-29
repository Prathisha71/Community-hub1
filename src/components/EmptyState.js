import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SPACING, useTheme } from '../theme/theme';

export const EmptyState = ({ title, message, icon }) => {
  const { colors } = useTheme();
  
  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === 'string') {
      return <Feather name={icon} size={48} color={colors.textSecondary} />;
    }
    return icon;
  };

  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{renderIcon()}</View>}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message && <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  iconContainer: {
    marginBottom: SPACING.lg,
    opacity: 0.8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});

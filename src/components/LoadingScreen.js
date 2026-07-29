import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { SPACING, useTheme } from '../theme/theme';

export const LoadingScreen = ({ message = 'Loading...' }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors ? colors.background : '#F8F9FA' }]}>
      <ActivityIndicator size="large" color={colors ? colors.primary : '#007BFF'} />
      <Text style={[styles.text, { color: colors ? colors.textSecondary : '#6c757d' }]}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: SPACING.md,
    fontSize: 16,
    fontWeight: '500',
  },
});

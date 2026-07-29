import React from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { COLORS, SPACING } from '../../theme/theme';
import { EmptyState, PrimaryButton, PremiumCard } from '../../components';

export default function RegistrationSuccess({ navigation }) {
  return (
    <KeyboardAvoidingView 
      style={{flex: 1}} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <PremiumCard style={styles.card}>
            <EmptyState
              title="Registration Submitted Successfully"
              message="Your account is pending approval. You can track your application status from the login screen."
            />
            <PrimaryButton 
              title="Back to Login"
              onPress={() => navigation.navigate('MemberLogin')}
              style={styles.button}
            />
          </PremiumCard>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  container: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  card: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
    marginBottom: SPACING.lg,
  },
  button: {
    width: '100%',
    marginTop: SPACING.xl,
  }
});

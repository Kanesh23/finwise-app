// ============================================
// FinanceCard - Reusable stat card for Home Dashboard
// ============================================
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { radius, spacing } from '../theme/colors';

export default function FinanceCard({ theme, label, value, icon, color, wide }) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.card, shadowColor: theme.shadow, width: wide ? '100%' : '48%' }
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      </View>
      <Text style={[styles.value, { color: color || theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3
  },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  icon: { fontSize: 16, marginRight: 6 },
  label: { fontSize: 12, fontWeight: '600' },
  value: { fontSize: 20, fontWeight: '800' }
});

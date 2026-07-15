// ============================================
// PrimaryButton - Reusable gradient-style button
// ============================================
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { radius, spacing } from '../theme/colors';

export default function PrimaryButton({ title, onPress, theme, loading, outline, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={loading}
      style={[
        styles.button,
        {
          backgroundColor: outline ? 'transparent' : theme.primary,
          borderWidth: outline ? 1.5 : 0,
          borderColor: theme.primary
        },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? theme.primary : '#fff'} />
      ) : (
        <Text style={[styles.text, { color: outline ? theme.primary : '#fff' }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm
  },
  text: { fontSize: 15, fontWeight: '700' }
});

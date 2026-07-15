// ============================================
// InputField - Reusable labeled text input with error text
// ============================================
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { radius, spacing } from '../theme/colors';

export default function InputField({ theme, label, value, onChangeText, error, ...rest }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          {
            backgroundColor: theme.surface,
            color: theme.text,
            borderColor: error ? theme.expense : focused ? theme.primary : theme.border
          }
        ]}
        {...rest}
      />
      {error ? <Text style={[styles.error, { color: theme.expense }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15
  },
  error: { fontSize: 12, marginTop: 4 }
});

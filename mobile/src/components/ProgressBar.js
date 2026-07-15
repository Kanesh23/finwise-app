// ============================================
// ProgressBar - Used in Savings Goals
// ============================================
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { radius } from '../theme/colors';

export default function ProgressBar({ theme, percentage, color }) {
  const pct = Math.max(0, Math.min(percentage, 100));
  return (
    <View style={[styles.track, { backgroundColor: theme.border }]}>
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color || theme.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: radius.full, overflow: 'hidden', width: '100%' },
  fill: { height: '100%', borderRadius: radius.full }
});

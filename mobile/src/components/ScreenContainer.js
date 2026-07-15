// ============================================
// ScreenContainer - Consistent safe-area + background wrapper
// ============================================
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScreenContainer({ theme, children, scroll = true, style }) {
  const Wrapper = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <Wrapper
        style={{ flex: 1 }}
        contentContainerStyle={scroll ? [styles.content, style] : [{ flex: 1 }, style]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </Wrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 }
});

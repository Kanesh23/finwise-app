// ============================================
// Home Dashboard Screen
// ============================================
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import FinanceCard from '../../components/FinanceCard';
import { radius, spacing } from '../../theme/colors';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function HomeScreen({ navigation }) {
  const { theme } = useTheme();
  const { user } = useAuth();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const res = await api.get('/dashboard/summary');
      setSummary(res.data.data);
    } catch (err) {
      console.log('Dashboard fetch error:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchSummary();
    }, [])
  );

  const quickActions = [
    { label: 'Add Income', icon: '💰', onPress: () => navigation.navigate('AddTransaction', { type: 'income' }) },
    { label: 'Add Expense', icon: '🧾', onPress: () => navigation.navigate('AddTransaction', { type: 'expense' }) },
    { label: 'Add Investment', icon: '📈', onPress: () => navigation.navigate('Investments') },
    { label: 'Create Goal', icon: '🎯', onPress: () => navigation.navigate('AddGoal') }
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchSummary} tintColor={theme.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.welcome, { color: theme.textSecondary }]}>Welcome back,</Text>
        <Text style={[styles.name, { color: theme.text }]}>{user?.full_name || 'there'} 👋</Text>

        <View style={[styles.balanceCard, { backgroundColor: theme.primary }]}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceValue}>{fmt(summary?.total_balance)}</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balanceSub}>Net Worth: {fmt(summary?.net_worth)}</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <FinanceCard theme={theme} label="Monthly Income" value={fmt(summary?.monthly_income)} icon="📥" color={theme.income} />
          <FinanceCard theme={theme} label="Monthly Expenses" value={fmt(summary?.monthly_expenses)} icon="📤" color={theme.expense} />
          <FinanceCard theme={theme} label="Total Savings" value={fmt(summary?.total_savings)} icon="🏦" />
          <FinanceCard theme={theme} label="Investment Value" value={fmt(summary?.investment_value)} icon="📊" />
          <FinanceCard theme={theme} label="Financial Health Score" value={`${summary?.financial_health_score ?? '--'} / 100`} icon="❤️" wide />
        </View>

        <View style={[styles.tipCard, { backgroundColor: theme.card }]}>
          <Text style={styles.tipIcon}>💡</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.tipTitle, { color: theme.text }]}>AI Tip of the Day</Text>
            <Text style={[styles.tipText, { color: theme.textSecondary }]}>{summary?.ai_tip_of_the_day}</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          {quickActions.map((a) => (
            <TouchableOpacity key={a.label} style={[styles.actionButton, { backgroundColor: theme.card }]} onPress={a.onPress}>
              <Text style={{ fontSize: 22 }}>{a.icon}</Text>
              <Text style={[styles.actionLabel, { color: theme.text }]}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  welcome: { fontSize: 14, marginTop: 8 },
  name: { fontSize: 24, fontWeight: '800', marginBottom: 20 },
  balanceCard: { borderRadius: radius.xl, padding: 22, marginBottom: 20 },
  balanceLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  balanceValue: { color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 6 },
  balanceRow: { marginTop: 10 },
  balanceSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tipCard: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.md, marginTop: 4, marginBottom: 24 },
  tipIcon: { fontSize: 24, marginRight: 12 },
  tipTitle: { fontWeight: '700', fontSize: 14, marginBottom: 2 },
  tipText: { fontSize: 13 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  actionButton: { width: '48%', alignItems: 'center', paddingVertical: 18, borderRadius: radius.lg, marginBottom: 12 },
  actionLabel: { fontSize: 12, fontWeight: '600', marginTop: 6, textAlign: 'center' }
});
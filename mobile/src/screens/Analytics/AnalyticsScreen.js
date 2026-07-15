// ============================================
// Analytics Screen - Pie, Bar, Line charts
// ============================================
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart, BarChart, LineChart } from 'react-native-chart-kit';
import { lightTheme, darkTheme, radius, spacing } from '../../theme/colors';
import api from '../../api/axiosInstance';

const screenWidth = Dimensions.get('window').width - 40;
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const PIE_COLORS = ['#5B4FE9', '#8C6EF2', '#00C2A8', '#E5484D', '#F5A623', '#4FA5E9', '#E94FA0', '#7ED957', '#B37EE9'];

export default function AnalyticsScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  const [expenseByCategory, setExpenseByCategory] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [savingsGrowth, setSavingsGrowth] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [catRes, monthRes, savingsRes, summaryRes] = await Promise.all([
        api.get('/analytics/expense-by-category'),
        api.get('/analytics/monthly-income-expense'),
        api.get('/analytics/savings-growth'),
        api.get('/analytics/summary')
      ]);
      setExpenseByCategory(catRes.data.data);
      setMonthlyData(monthRes.data.data);
      setSavingsGrowth(savingsRes.data.data);
      setSummary(summaryRes.data.data);
    } catch (err) {
      console.log('Analytics fetch error:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchAll(); }, []));

  const chartConfig = {
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    color: (opacity = 1) => theme.mode === 'dark' ? `rgba(140,110,242,${opacity})` : `rgba(91,79,233,${opacity})`,
    labelColor: () => theme.textSecondary,
    decimalPlaces: 0,
    barPercentage: 0.6
  };

  const pieData = expenseByCategory.map((c, i) => ({
    name: c.category,
    population: Number(c.total),
    color: PIE_COLORS[i % PIE_COLORS.length],
    legendFontColor: theme.textSecondary,
    legendFontSize: 12
  }));

  const barData = {
    labels: monthlyData.map((m) => m.month.slice(5)),
    datasets: [{ data: monthlyData.length ? monthlyData.map((m) => m.income - m.expense) : [0] }]
  };

  const lineData = {
    labels: savingsGrowth.map((s) => s.month.slice(5)),
    datasets: [{ data: savingsGrowth.length ? savingsGrowth.map((s) => s.savings) : [0] }]
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} refreshControl={undefined}>
        <Text style={[styles.title, { color: theme.text }]}>Analytics</Text>

        <View style={styles.summaryRow}>
          <SummaryChip theme={theme} label="Total Income" value={fmt(summary?.total_income)} color={theme.income} />
          <SummaryChip theme={theme} label="Total Expenses" value={fmt(summary?.total_expenses)} color={theme.expense} />
        </View>
        <View style={styles.summaryRow}>
          <SummaryChip theme={theme} label="Monthly Savings" value={fmt(summary?.monthly_savings)} />
          <SummaryChip theme={theme} label="Top Category" value={summary?.highest_spending_category || '—'} />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Expense by Category</Text>
        {pieData.length > 0 ? (
          <PieChart
            data={pieData}
            width={screenWidth}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="8"
          />
        ) : (
          <EmptyChart theme={theme} />
        )}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Monthly Income vs Expense (Net)</Text>
        {monthlyData.length > 0 ? (
          <BarChart
            data={barData}
            width={screenWidth}
            height={220}
            chartConfig={chartConfig}
            yAxisLabel="₹"
            yAxisSuffix=""
            fromZero
            style={{ borderRadius: radius.lg }}
          />
        ) : (
          <EmptyChart theme={theme} />
        )}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Savings Growth</Text>
        {savingsGrowth.length > 0 ? (
          <LineChart
            data={lineData}
            width={screenWidth}
            height={200}
            chartConfig={chartConfig}
            bezier
            style={{ borderRadius: radius.lg }}
          />
        ) : (
          <EmptyChart theme={theme} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryChip({ theme, label, value, color }) {
  return (
    <View style={[styles.chipCard, { backgroundColor: theme.card }]}>
      <Text style={[styles.chipLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Text style={[styles.chipValue, { color: color || theme.text }]}>{value}</Text>
    </View>
  );
}

function EmptyChart({ theme }) {
  return (
    <View style={[styles.emptyBox, { backgroundColor: theme.card }]}>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Not enough data yet. Add some transactions.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  chipCard: { width: '48%', borderRadius: radius.lg, padding: spacing.md },
  chipLabel: { fontSize: 12, fontWeight: '600' },
  chipValue: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 10 },
  emptyBox: { borderRadius: radius.lg, padding: 24, alignItems: 'center' }
});

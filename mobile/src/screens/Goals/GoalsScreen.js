// ============================================
// Savings Goals Screen
// ============================================
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import ProgressBar from '../../components/ProgressBar';
import { lightTheme, darkTheme, radius, spacing } from '../../theme/colors';
import api from '../../api/axiosInstance';

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function GoalsScreen({ navigation }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals');
      setGoals(res.data.data);
    } catch (err) {
      console.log('Goals fetch error:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchGoals(); }, []));

  const handleDelete = (id) => {
    Alert.alert('Delete Goal', 'Are you sure you want to delete this goal?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/goals/${id}`); fetchGoals(); }
        catch { Alert.alert('Error', 'Could not delete goal.'); }
      } }
    ]);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card }]}
      onLongPress={() => handleDelete(item.id)}
      onPress={() => navigation.navigate('AddGoal', { goal: item })}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={[styles.name, { color: theme.text }]}>{item.goal_name}</Text>
        <Text style={[styles.percent, { color: theme.primary }]}>{item.progress_percentage}%</Text>
      </View>
      <ProgressBar theme={theme} percentage={item.progress_percentage} color={theme.primary} />
      <View style={styles.footerRow}>
        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
          {fmt(item.current_savings)} of {fmt(item.target_amount)}
        </Text>
        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
          {fmt(item.remaining_amount)} left
        </Text>
      </View>
      {item.target_date ? (
        <Text style={{ color: theme.textSecondary, fontSize: 11, marginTop: 4 }}>
          Target date: {item.target_date.slice(0, 10)}
        </Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Savings Goals</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={() => navigation.navigate('AddGoal', {})}>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={goals}
        keyExtractor={(g) => String(g.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20, paddingTop: 4 }}
        refreshing={loading}
        onRefresh={fetchGoals}
        ListEmptyComponent={!loading ? (
          <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 20 }}>
            No goals yet. Tap + to create your first savings goal.
          </Text>
        ) : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  title: { fontSize: 24, fontWeight: '800' },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.lg, padding: spacing.md, marginBottom: 12 },
  name: { fontSize: 15, fontWeight: '700' },
  percent: { fontSize: 14, fontWeight: '800' },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }
});

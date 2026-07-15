// ============================================
// Transactions Screen - List, edit, delete
// ============================================
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { lightTheme, darkTheme, radius, spacing } from '../../theme/colors';
import api from '../../api/axiosInstance';

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const CATEGORY_ICONS = {
  Salary: '💼', Business: '🏢', Freelance: '💻', Bonus: '🎁',
  Food: '🍔', Shopping: '🛍️', Travel: '✈️', Bills: '🧾', Medical: '💊',
  Education: '📚', Entertainment: '🎬', Fuel: '⛽', Other: '🔖'
};

export default function TransactionsScreen({ navigation }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('all'); // all | income | expense
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const params = filter !== 'all' ? { type: filter } : {};
      const res = await api.get('/transactions', { params });
      setTransactions(res.data.data);
    } catch (err) {
      console.log('Transactions fetch error:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [filter])
  );

  const handleDelete = (id) => {
    const doDelete = async () => {
      try {
        await api.delete(`/transactions/${id}`);
        fetchTransactions();
      } catch (err) {
        if (Platform.OS === 'web') {
          window.alert('Could not delete transaction.');
        } else {
          Alert.alert('Error', 'Could not delete transaction.');
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this transaction?')) {
        doDelete();
      }
    } else {
      Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete }
      ]);
    }
  };

  const renderItem = ({ item }) => (
    <View style={[styles.row, { backgroundColor: theme.card }]}>
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
        onPress={() => navigation.navigate('AddTransaction', { transaction: item })}
      >
        <View style={[styles.iconCircle, { backgroundColor: theme.background }]}>
          <Text style={{ fontSize: 18 }}>{CATEGORY_ICONS[item.category] || '🔖'}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.category, { color: theme.text }]}>{item.category}</Text>
          <Text style={[styles.desc, { color: theme.textSecondary }]} numberOfLines={1}>
            {item.description || item.transaction_date}
          </Text>
        </View>
        <Text style={[styles.amount, { color: item.type === 'income' ? theme.income : theme.expense }]}>
          {item.type === 'income' ? '+' : '-'}{fmt(item.amount)}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ marginLeft: 12, padding: 4 }}>
        <Text style={{ fontSize: 18 }}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Transactions</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
          onPress={() => navigation.navigate('AddTransaction', {})}
        >
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {['all', 'income', 'expense'].map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterChip,
              { backgroundColor: filter === f ? theme.primary : theme.card }
            ]}
          >
            <Text style={{ color: filter === f ? '#fff' : theme.text, fontWeight: '600', fontSize: 13 }}>
              {f === 'all' ? 'All' : f === 'income' ? 'Income' : 'Expense'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20, paddingTop: 4 }}
        refreshing={loading}
        onRefresh={fetchTransactions}
        ListEmptyComponent={
          !loading ? (
            <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 40 }}>
              No transactions yet. Tap + to add one.
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  title: { fontSize: 24, fontWeight: '800' },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 16, gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.full, marginRight: 8 },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.lg, marginBottom: 10 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  category: { fontSize: 15, fontWeight: '700' },
  desc: { fontSize: 12, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '800' }
});
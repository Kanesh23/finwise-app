// ============================================
// Add / Edit Transaction Screen
// ============================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { lightTheme, darkTheme, radius } from '../../theme/colors';
import api from '../../api/axiosInstance';

const INCOME_CATEGORIES = ['Salary', 'Business', 'Freelance', 'Bonus', 'Other'];
const EXPENSE_CATEGORIES = ['Food', 'Shopping', 'Travel', 'Bills', 'Medical', 'Education', 'Entertainment', 'Fuel', 'Other'];

export default function AddTransactionScreen({ navigation, route }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;
  const editing = route.params?.transaction;

  const [type, setType] = useState(editing?.type || route.params?.type || 'expense');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [category, setCategory] = useState(editing?.category || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [date, setDate] = useState(editing?.transaction_date?.slice(0, 10) || new Date().toISOString().slice(0, 10));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const validate = () => {
    const e = {};
    if (!amount || isNaN(amount) || Number(amount) <= 0) e.amount = 'Enter a valid amount.';
    if (!category) e.category = 'Select a category.';
    if (!date) e.date = 'Enter date as YYYY-MM-DD.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = { type, amount: Number(amount), category, description, transaction_date: date };
      if (editing) {
        await api.put(`/transactions/${editing.id}`, payload);
      } else {
        await api.post('/transactions', payload);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not save transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.title, { color: theme.text }]}>{editing ? 'Edit' : 'Add'} Transaction</Text>

        <View style={styles.toggleRow}>
          {['expense', 'income'].map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => { setType(t); setCategory(''); }}
              style={[
                styles.toggleBtn,
                { backgroundColor: type === t ? (t === 'income' ? theme.income : theme.expense) : theme.card }
              ]}
            >
              <Text style={{ color: type === t ? '#fff' : theme.text, fontWeight: '700' }}>
                {t === 'income' ? 'Income' : 'Expense'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <InputField theme={theme} label="Amount (₹)" value={amount} onChangeText={setAmount} error={errors.amount} placeholder="0.00" keyboardType="numeric" />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
        <View style={styles.chipsWrap}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, { backgroundColor: category === c ? theme.primary : theme.card }]}
            >
              <Text style={{ color: category === c ? '#fff' : theme.text, fontSize: 13, fontWeight: '600' }}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.category ? <Text style={{ color: theme.expense, fontSize: 12, marginTop: 4 }}>{errors.category}</Text> : null}

        <InputField theme={theme} label="Description (optional)" value={description} onChangeText={setDescription} placeholder="e.g. Groceries at supermarket" />
        <InputField theme={theme} label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} error={errors.date} placeholder="2026-07-11" />

        <PrimaryButton title={editing ? 'Update Transaction' : 'Save Transaction'} theme={theme} onPress={handleSave} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 20 },
  toggleRow: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  toggleBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center', marginRight: 10 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, marginRight: 8, marginBottom: 8 }
});

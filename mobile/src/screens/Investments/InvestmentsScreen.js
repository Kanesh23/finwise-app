// ============================================
// Investments Screen - Gold & Fixed Deposit tracker
// ============================================
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, ScrollView, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { lightTheme, darkTheme, radius, spacing } from '../../theme/colors';
import api from '../../api/axiosInstance';

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const TYPES = ['Gold', 'Fixed Deposit'];

export default function InvestmentsScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  const [name, setName] = useState('');
  const [invType, setInvType] = useState('Gold');
  const [invested, setInvested] = useState('');
  const [current, setCurrent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const fetchInvestments = async () => {
    try {
      const res = await api.get('/investments');
      setInvestments(res.data.data);
    } catch (err) {
      console.log('Investments fetch error:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchInvestments(); }, []));

  const totalValue = investments.reduce((sum, i) => sum + Number(i.current_value), 0);

  const resetForm = () => {
    setName(''); setInvType('Gold'); setInvested(''); setCurrent(''); setDate(new Date().toISOString().slice(0, 10));
  };

  const handleAdd = async () => {
    if (!name || !invested || !current || !date) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/investments', {
        investment_name: name,
        investment_type: invType,
        invested_amount: Number(invested),
        current_value: Number(current),
        investment_date: date
      });
      setModalVisible(false);
      resetForm();
      fetchInvestments();
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not add investment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Investment', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/investments/${id}`); fetchInvestments(); }
        catch { Alert.alert('Error', 'Could not delete investment.'); }
      } }
    ]);
  };

  const renderItem = ({ item }) => {
    const profit = Number(item.current_value) - Number(item.invested_amount);
    return (
      <TouchableOpacity style={[styles.card, { backgroundColor: theme.card }]} onLongPress={() => handleDelete(item.id)}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[styles.name, { color: theme.text }]}>{item.investment_name}</Text>
          <Text style={[styles.type, { color: theme.primary }]}>{item.investment_type}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <View>
            <Text style={{ color: theme.textSecondary, fontSize: 11 }}>Invested</Text>
            <Text style={{ color: theme.text, fontWeight: '700' }}>{fmt(item.invested_amount)}</Text>
          </View>
          <View>
            <Text style={{ color: theme.textSecondary, fontSize: 11 }}>Current Value</Text>
            <Text style={{ color: theme.text, fontWeight: '700' }}>{fmt(item.current_value)}</Text>
          </View>
          <View>
            <Text style={{ color: theme.textSecondary, fontSize: 11 }}>P/L</Text>
            <Text style={{ color: profit >= 0 ? theme.income : theme.expense, fontWeight: '700' }}>
              {profit >= 0 ? '+' : ''}{fmt(profit)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Investments</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={() => setModalVisible(true)}>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.totalCard, { backgroundColor: theme.primary }]}>
        <Text style={styles.totalLabel}>Total Investment Value</Text>
        <Text style={styles.totalValue}>{fmt(totalValue)}</Text>
      </View>

      <FlatList
        data={investments}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20, paddingTop: 4 }}
        refreshing={loading}
        onRefresh={fetchInvestments}
        ListEmptyComponent={!loading ? (
          <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 20 }}>
            No investments yet. Tap + to add Gold or Fixed Deposit.
          </Text>
        ) : null}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.background }]}>
            <ScrollView>
              <Text style={[styles.title, { color: theme.text, marginBottom: 16 }]}>Add Investment</Text>

              <View style={styles.toggleRow}>
                {TYPES.map((t) => (
                  <TouchableOpacity key={t} onPress={() => setInvType(t)}
                    style={[styles.toggleBtn, { backgroundColor: invType === t ? theme.primary : theme.card }]}>
                    <Text style={{ color: invType === t ? '#fff' : theme.text, fontWeight: '700' }}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <InputField theme={theme} label="Investment Name" value={name} onChangeText={setName} placeholder="e.g. SBI Gold Fund" />
              <InputField theme={theme} label="Invested Amount (₹)" value={invested} onChangeText={setInvested} keyboardType="numeric" placeholder="10000" />
              <InputField theme={theme} label="Current Value (₹)" value={current} onChangeText={setCurrent} keyboardType="numeric" placeholder="10500" />
              <InputField theme={theme} label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="2026-07-11" />

              <PrimaryButton title="Save Investment" theme={theme} onPress={handleAdd} loading={saving} />
              <PrimaryButton title="Cancel" theme={theme} outline onPress={() => { setModalVisible(false); resetForm(); }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  title: { fontSize: 24, fontWeight: '800' },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  totalCard: { margin: 20, marginBottom: 4, borderRadius: radius.xl, padding: 20 },
  totalLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 6 },
  card: { borderRadius: radius.lg, padding: spacing.md, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: '700' },
  type: { fontSize: 12, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: 20, maxHeight: '85%' },
  toggleRow: { flexDirection: 'row', marginBottom: 16, gap: 10 },
  toggleBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center', marginRight: 10 }
});

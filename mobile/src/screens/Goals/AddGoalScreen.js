// ============================================
// Add / Edit Savings Goal Screen
// ============================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { lightTheme, darkTheme } from '../../theme/colors';
import api from '../../api/axiosInstance';

export default function AddGoalScreen({ navigation, route }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;
  const editing = route.params?.goal;

  const [goalName, setGoalName] = useState(editing?.goal_name || '');
  const [targetAmount, setTargetAmount] = useState(editing ? String(editing.target_amount) : '');
  const [currentSavings, setCurrentSavings] = useState(editing ? String(editing.current_savings) : '0');
  const [targetDate, setTargetDate] = useState(editing?.target_date?.slice(0, 10) || '');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!goalName.trim()) e.goalName = 'Goal name is required.';
    if (!targetAmount || isNaN(targetAmount) || Number(targetAmount) <= 0) e.targetAmount = 'Enter a valid target amount.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        goal_name: goalName,
        target_amount: Number(targetAmount),
        current_savings: Number(currentSavings || 0),
        target_date: targetDate || null
      };
      if (editing) {
        await api.put(`/goals/${editing.id}`, payload);
      } else {
        await api.post('/goals', payload);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not save goal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.title, { color: theme.text }]}>{editing ? 'Edit' : 'Create'} Savings Goal</Text>

        <InputField theme={theme} label="Goal Name" value={goalName} onChangeText={setGoalName} error={errors.goalName} placeholder="e.g. New Laptop" />
        <InputField theme={theme} label="Target Amount (₹)" value={targetAmount} onChangeText={setTargetAmount} error={errors.targetAmount} keyboardType="numeric" placeholder="50000" />
        <InputField theme={theme} label="Current Savings (₹)" value={currentSavings} onChangeText={setCurrentSavings} keyboardType="numeric" placeholder="0" />
        <InputField theme={theme} label="Target Date (YYYY-MM-DD, optional)" value={targetDate} onChangeText={setTargetDate} placeholder="2026-12-31" />

        <PrimaryButton title={editing ? 'Update Goal' : 'Create Goal'} theme={theme} onPress={handleSave} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 20 }
});

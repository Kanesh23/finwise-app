// ============================================
// Forgot Password Screen
// ============================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, useColorScheme } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { lightTheme, darkTheme } from '../../theme/colors';
import api from '../../api/axiosInstance';

export default function ForgotPasswordScreen({ navigation }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required.';
    if (!newPassword || newPassword.length < 6) e.newPassword = 'New password must be at least 6 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleReset = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim(), new_password: newPassword });
      Alert.alert('Success', res.data.message, [{ text: 'OK', onPress: () => navigation.navigate('Login') }]);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer theme={theme}>
      <Text style={[styles.heading, { color: theme.text }]}>Reset password 🔑</Text>
      <Text style={[styles.subheading, { color: theme.textSecondary }]}>
        Enter your account email and choose a new password.
      </Text>

      <View style={{ marginTop: 32 }}>
        <InputField theme={theme} label="Email" value={email} onChangeText={setEmail} error={errors.email} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
        <InputField theme={theme} label="New Password" value={newPassword} onChangeText={setNewPassword} error={errors.newPassword} placeholder="••••••••" secureTextEntry />
        <PrimaryButton title="Reset Password" theme={theme} onPress={handleReset} loading={loading} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 28, fontWeight: '800', marginTop: 20 },
  subheading: { fontSize: 14, marginTop: 6, lineHeight: 20 }
});

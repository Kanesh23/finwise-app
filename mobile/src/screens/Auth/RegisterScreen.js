// ============================================
// Register Screen
// ============================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { lightTheme, darkTheme } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = 'Full name is required.';
    if (!email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email.';
    if (!password) e.password = 'Password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (confirmPassword !== password) e.confirmPassword = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register(fullName.trim(), email.trim(), password, confirmPassword);
    } catch (err) {
      Alert.alert('Registration failed', err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer theme={theme}>
      <Text style={[styles.heading, { color: theme.text }]}>Create account ✨</Text>
      <Text style={[styles.subheading, { color: theme.textSecondary }]}>Start tracking your finances today</Text>

      <View style={{ marginTop: 32 }}>
        <InputField theme={theme} label="Full Name" value={fullName} onChangeText={setFullName} error={errors.fullName} placeholder="John Doe" />
        <InputField theme={theme} label="Email" value={email} onChangeText={setEmail} error={errors.email} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
        <InputField theme={theme} label="Password" value={password} onChangeText={setPassword} error={errors.password} placeholder="••••••••" secureTextEntry />
        <InputField theme={theme} label="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} error={errors.confirmPassword} placeholder="••••••••" secureTextEntry />

        <PrimaryButton title="Sign Up" theme={theme} onPress={handleRegister} loading={loading} style={{ marginTop: 12 }} />

        <View style={styles.footerRow}>
          <Text style={{ color: theme.textSecondary }}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={{ color: theme.primary, fontWeight: '700' }}>Log In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 28, fontWeight: '800', marginTop: 20 },
  subheading: { fontSize: 14, marginTop: 6 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 }
});

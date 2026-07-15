// ============================================
// Login Screen
// ============================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { lightTheme, darkTheme } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email.';
    if (!password) e.password = 'Password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      Alert.alert('Login failed', err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer theme={theme}>
      <Text style={[styles.heading, { color: theme.text }]}>Welcome back 👋</Text>
      <Text style={[styles.subheading, { color: theme.textSecondary }]}>Log in to continue to FinWise</Text>

      <View style={{ marginTop: 32 }}>
        <InputField
          theme={theme}
          label="Email"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <InputField
          theme={theme}
          label="Password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          placeholder="••••••••"
          secureTextEntry
        />

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={{ alignSelf: 'flex-end' }}>
          <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 13 }}>Forgot password?</Text>
        </TouchableOpacity>

        <PrimaryButton title="Log In" theme={theme} onPress={handleLogin} loading={loading} style={{ marginTop: 20 }} />

        <View style={styles.footerRow}>
          <Text style={{ color: theme.textSecondary }}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={{ color: theme.primary, fontWeight: '700' }}>Sign Up</Text>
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

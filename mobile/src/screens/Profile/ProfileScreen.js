// ============================================
// Profile Screen
// ============================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { radius, spacing } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../api/axiosInstance';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
  const { theme, mode, toggleTheme } = useTheme();
  const { user, logout, setUser } = useAuth();

  const [editModal, setEditModal] = useState(false);
  const [passwordModal, setPasswordModal] = useState(false);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const updated = { ...user, full_name: fullName };
      await AsyncStorage.setItem('finwise_user', JSON.stringify(updated));
      setUser(updated);
      setEditModal(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      if (Platform.OS === 'web') {
        window.alert('Please fill both fields; new password must be at least 6 characters.');
      } else {
        Alert.alert('Invalid input', 'Please fill both fields; new password must be at least 6 characters.');
      }
      return;
    }
    setSavingPassword(true);
    try {
      await api.post('/auth/forgot-password', { email: user.email, new_password: newPassword });
      if (Platform.OS === 'web') {
        window.alert('Password changed successfully.');
      } else {
        Alert.alert('Success', 'Password changed successfully.');
      }
      setPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Could not change password.';
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Error', msg);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        logout();
      }
    } else {
      Alert.alert('Log Out', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout }
      ]);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.title, { color: theme.text }]}>Profile</Text>

        <View style={[styles.card, { backgroundColor: theme.card, alignItems: 'center', paddingVertical: 28 }]}>
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.name, { color: theme.text }]}>{user?.full_name}</Text>
          <Text style={[styles.email, { color: theme.textSecondary }]}>{user?.email}</Text>
        </View>

        <TouchableOpacity style={[styles.option, { backgroundColor: theme.card }]} onPress={() => setEditModal(true)}>
          <Text style={{ fontSize: 18, marginRight: 12 }}>✏️</Text>
          <Text style={[styles.optionText, { color: theme.text }]}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.option, { backgroundColor: theme.card }]} onPress={() => setPasswordModal(true)}>
          <Text style={{ fontSize: 18, marginRight: 12 }}>🔒</Text>
          <Text style={[styles.optionText, { color: theme.text }]}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.option, { backgroundColor: theme.card, justifyContent: 'space-between' }]} onPress={toggleTheme}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 18, marginRight: 12 }}>{mode === 'dark' ? '🌙' : '☀️'}</Text>
            <Text style={[styles.optionText, { color: theme.text }]}>
              {mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </Text>
          </View>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>Switch</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.option, { backgroundColor: theme.card }]} onPress={confirmLogout}>
          <Text style={{ fontSize: 18, marginRight: 12 }}>🚪</Text>
          <Text style={[styles.optionText, { color: theme.expense }]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={editModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.background }]}>
            <Text style={[styles.title, { color: theme.text, marginBottom: 16 }]}>Edit Profile</Text>
            <InputField theme={theme} label="Full Name" value={fullName} onChangeText={setFullName} />
            <PrimaryButton title="Save Changes" theme={theme} onPress={handleSaveProfile} loading={savingProfile} />
            <PrimaryButton title="Cancel" theme={theme} outline onPress={() => setEditModal(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={passwordModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.background }]}>
            <Text style={[styles.title, { color: theme.text, marginBottom: 16 }]}>Change Password</Text>
            <InputField theme={theme} label="Current Password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry />
            <InputField theme={theme} label="New Password" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
            <PrimaryButton title="Update Password" theme={theme} onPress={handleChangePassword} loading={savingPassword} />
            <PrimaryButton title="Cancel" theme={theme} outline onPress={() => setPasswordModal(false)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 20 },
  card: { borderRadius: radius.xl, marginBottom: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 26, fontWeight: '800' },
  name: { fontSize: 18, fontWeight: '700' },
  email: { fontSize: 13, marginTop: 4 },
  option: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.lg, marginBottom: 12 },
  optionText: { fontSize: 15, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: 20 }
});
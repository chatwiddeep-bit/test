import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';

export default function SettingsScreen() {
  const { user, logout, t, language, setLanguage } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      t.logout,
      'Are you sure you want to logout?',
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.logout,
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const toggleLanguage = async () => {
    await setLanguage(language === 'en' ? 'mr' : 'en');
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* User Info Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#E91E63" />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, user?.is_paid ? styles.paidStatus : styles.unpaidStatus]}>
                {user?.is_paid ? 'Premium' : 'Free'}
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Status */}
        {!user?.is_paid && (
          <TouchableOpacity
            style={styles.paymentCard}
            onPress={() => router.push('/payment')}
          >
            <Ionicons name="diamond" size={24} color="#C9A227" />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>{t.activateAccount}</Text>
              <Text style={styles.paymentSubtitle}>{t.unlockContact}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#C9A227" />
          </TouchableOpacity>
        )}

        {/* Settings Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.settings}</Text>

          {/* Language Toggle */}
          <TouchableOpacity style={styles.option} onPress={toggleLanguage}>
            <View style={styles.optionLeft}>
              <Ionicons name="language" size={22} color="#E91E63" />
              <Text style={styles.optionText}>{t.language}</Text>
            </View>
            <View style={styles.langSwitch}>
              <Text style={[styles.langOption, language === 'en' && styles.langOptionActive]}>EN</Text>
              <Text style={styles.langDivider}>|</Text>
              <Text style={[styles.langOption, language === 'mr' && styles.langOptionActive]}>मर</Text>
            </View>
          </TouchableOpacity>

          {/* My Profile */}
          <TouchableOpacity style={styles.option} onPress={() => router.push('/(tabs)/create')}>
            <View style={styles.optionLeft}>
              <Ionicons name="person-circle" size={22} color="#E91E63" />
              <Text style={styles.optionText}>{t.myProfile}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#ccc" />
          </TouchableOpacity>

          {/* Admin Panel (only for admins) */}
          {(user?.role === 'super_admin' || user?.role === 'editor') && (
            <TouchableOpacity style={styles.option} onPress={() => router.push('/(admin)')}>
              <View style={styles.optionLeft}>
                <Ionicons name="shield" size={22} color="#E91E63" />
                <Text style={styles.optionText}>{t.admin}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#ccc" />
            </TouchableOpacity>
          )}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out" size={22} color="#fff" />
          <Text style={styles.logoutText}>{t.logout}</Text>
        </TouchableOpacity>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>{t.appName}</Text>
          <Text style={styles.appVersion}>Version 2.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 16 },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#FDE8EF', justifyContent: 'center', alignItems: 'center' },
  userInfo: { flex: 1, marginLeft: 16 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  userEmail: { fontSize: 14, color: '#666', marginTop: 2 },
  statusBadge: { marginTop: 8 },
  statusText: { fontSize: 12, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  paidStatus: { backgroundColor: '#C9A227', color: '#fff' },
  unpaidStatus: { backgroundColor: '#f0f0f0', color: '#666' },
  paymentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8E7', padding: 16, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#C9A227' },
  paymentInfo: { flex: 1, marginLeft: 12 },
  paymentTitle: { fontSize: 16, fontWeight: 'bold', color: '#8B4513' },
  paymentSubtitle: { fontSize: 13, color: '#A67C52', marginTop: 2 },
  section: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionText: { fontSize: 16, color: '#333' },
  langSwitch: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  langOption: { fontSize: 14, color: '#999', fontWeight: '600' },
  langOptionActive: { color: '#E91E63' },
  langDivider: { marginHorizontal: 8, color: '#ddd' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E91E63', padding: 16, borderRadius: 12, gap: 8 },
  logoutText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  appInfo: { alignItems: 'center', marginTop: 32, paddingBottom: 32 },
  appName: { fontSize: 18, fontWeight: 'bold', color: '#E91E63' },
  appVersion: { fontSize: 12, color: '#999', marginTop: 4 },
});

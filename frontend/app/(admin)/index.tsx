import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Stats {
  total_users: number;
  paid_users: number;
  total_profiles: number;
  pending_profiles: number;
  approved_profiles: number;
}

export default function AdminDashboard() {
  const { user, token, t, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isSuperAdmin = user?.role === 'super_admin';

  useEffect(() => {
    if (isSuperAdmin) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (isSuperAdmin) {
      fetchStats();
    } else {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#8B4513']} />}
      >
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeIcon}>
            <Ionicons name="shield" size={40} color="#C9A227" />
          </View>
          <View style={styles.welcomeInfo}>
            <Text style={styles.welcomeName}>{user?.name}</Text>
            <Text style={styles.welcomeRole}>
              {user?.role === 'super_admin' ? 'Super Admin' : 'Editor'}
            </Text>
          </View>
        </View>

        {/* Stats Cards (Super Admin Only) */}
        {isSuperAdmin && stats && (
          <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="people" size={30} color="#1976D2" />
                <Text style={styles.statValue}>{stats.total_users}</Text>
                <Text style={styles.statLabel}>{t.totalUsers}</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="diamond" size={30} color="#388E3C" />
                <Text style={styles.statValue}>{stats.paid_users}</Text>
                <Text style={styles.statLabel}>{t.paidUsers}</Text>
              </View>
            </View>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="document" size={30} color="#F57C00" />
                <Text style={styles.statValue}>{stats.pending_profiles}</Text>
                <Text style={styles.statLabel}>{t.pendingProfiles}</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#F3E5F5' }]}>
                <Ionicons name="checkmark-circle" size={30} color="#7B1FA2" />
                <Text style={styles.statValue}>{stats.approved_profiles}</Text>
                <Text style={styles.statLabel}>{t.approvedProfiles}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          {/* User Management (Super Admin can see all, Editor can mark payments) */}
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/users')}>
            <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="people" size={24} color="#1976D2" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>{t.userManagement}</Text>
              <Text style={styles.actionSubtitle}>{t.markAsPaid}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
          </TouchableOpacity>

          {/* Profile Management */}
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/profiles')}>
            <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="document-text" size={24} color="#F57C00" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>{t.profileManagement}</Text>
              <Text style={styles.actionSubtitle}>{t.pendingApproval}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
          </TouchableOpacity>

          {/* Create Profile (Editor) */}
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/create-profile')}>
            <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="add-circle" size={24} color="#388E3C" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>{t.createByEditor}</Text>
              <Text style={styles.actionSubtitle}>{t.uploadBiodata}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
          </TouchableOpacity>

          {/* Go to User App */}
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)')}>
            <View style={[styles.actionIcon, { backgroundColor: '#FCE4EC' }]}>
              <Ionicons name="heart" size={24} color="#E91E63" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>{t.browse}</Text>
              <Text style={styles.actionSubtitle}>View app as user</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out" size={22} color="#fff" />
          <Text style={styles.logoutText}>{t.logout}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  welcomeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#8B4513', padding: 20, borderRadius: 16, marginBottom: 20 },
  welcomeIcon: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  welcomeInfo: { flex: 1, marginLeft: 16 },
  welcomeName: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  welcomeRole: { fontSize: 14, color: '#C9A227', marginTop: 4, fontWeight: '600' },
  statsContainer: { marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { flex: 1, alignItems: 'center', padding: 20, borderRadius: 16 },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#333', marginTop: 8 },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4, textAlign: 'center' },
  actionsContainer: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  actionCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  actionIcon: { width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionInfo: { flex: 1, marginLeft: 16 },
  actionTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  actionSubtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#8B4513', padding: 16, borderRadius: 12, gap: 8 },
  logoutText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});

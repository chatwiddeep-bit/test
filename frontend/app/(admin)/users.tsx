import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  role: string;
  is_paid: boolean;
  is_active: boolean;
  created_at: string;
}

export default function UserManagementScreen() {
  const { token, t, user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isSuperAdmin = currentUser?.role === 'super_admin';

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const togglePaidStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_paid: !currentStatus }),
      });

      if (response.ok) {
        Alert.alert('Success', `User ${!currentStatus ? 'activated' : 'deactivated'}`);
        fetchUsers();
      } else {
        Alert.alert(t.errorOccurred, 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      Alert.alert(t.errorOccurred, 'Network error');
    }
  };

  const changeUserRole = async (userId: string, newRole: string) => {
    if (!isSuperAdmin) {
      Alert.alert(t.errorOccurred, 'Only Super Admin can change roles');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        Alert.alert('Success', `Role changed to ${newRole}`);
        fetchUsers();
      } else {
        Alert.alert(t.errorOccurred, 'Failed to change role');
      }
    } catch (error) {
      console.error('Error changing role:', error);
      Alert.alert(t.errorOccurred, 'Network error');
    }
  };

  const renderUserCard = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={[styles.avatar, item.gender === 'Male' ? styles.avatarMale : styles.avatarFemale]}>
          <Ionicons name={item.gender === 'Male' ? 'male' : 'female'} size={20} color="#fff" />
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <Text style={styles.userPhone}>{item.phone}</Text>
        </View>
        <View style={styles.badges}>
          <View style={[styles.badge, item.is_paid ? styles.badgePaid : styles.badgeFree]}>
            <Text style={styles.badgeText}>{item.is_paid ? 'Paid' : 'Free'}</Text>
          </View>
          {item.role !== 'user' && (
            <View style={[styles.badge, styles.badgeAdmin]}>
              <Text style={styles.badgeText}>{item.role === 'super_admin' ? 'Admin' : 'Editor'}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        {/* Toggle Paid Status */}
        <TouchableOpacity
          style={[styles.actionButton, item.is_paid ? styles.actionDeactivate : styles.actionActivate]}
          onPress={() => togglePaidStatus(item.id, item.is_paid)}
        >
          <Ionicons name={item.is_paid ? 'close-circle' : 'checkmark-circle'} size={18} color="#fff" />
          <Text style={styles.actionButtonText}>
            {item.is_paid ? 'Deactivate' : t.markAsPaid}
          </Text>
        </TouchableOpacity>

        {/* Make Editor (Super Admin only) */}
        {isSuperAdmin && item.role === 'user' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.actionEditor]}
            onPress={() => changeUserRole(item.id, 'editor')}
          >
            <Ionicons name="shield" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Make Editor</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <FlatList
        data={users}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#8B4513']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16 },
  userCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  userHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  avatarMale: { backgroundColor: '#2196F3' },
  avatarFemale: { backgroundColor: '#E91E63' },
  userInfo: { flex: 1, marginLeft: 12 },
  userName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  userEmail: { fontSize: 13, color: '#666', marginTop: 2 },
  userPhone: { fontSize: 13, color: '#666' },
  badges: { gap: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgePaid: { backgroundColor: '#4CAF50' },
  badgeFree: { backgroundColor: '#9E9E9E' },
  badgeAdmin: { backgroundColor: '#8B4513' },
  badgeText: { fontSize: 11, fontWeight: 'bold', color: '#fff' },
  actions: { flexDirection: 'row', marginTop: 16, gap: 12 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 8, gap: 6 },
  actionActivate: { backgroundColor: '#4CAF50' },
  actionDeactivate: { backgroundColor: '#F44336' },
  actionEditor: { backgroundColor: '#8B4513' },
  actionButtonText: { fontSize: 13, fontWeight: '600', color: '#fff' },
  emptyContainer: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 12 },
});

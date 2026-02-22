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
  Modal,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import NaksheedarFrame from '../../src/components/NaksheedarFrame';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Profile {
  id: string;
  personal_info: {
    name: string;
    dob: string;
    gender: string;
    religion?: string;
  };
  photos: string[];
  biodata_image?: string;
  address: {
    district: string;
  };
  status: string;
  modification_note?: string;
  created_by: string;
}

export default function ProfileManagementScreen() {
  const { token, t } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [modificationNote, setModificationNote] = useState('');

  useEffect(() => {
    fetchProfiles();
  }, [filter]);

  const fetchProfiles = async () => {
    try {
      let url = `${API_URL}/api/admin/profiles`;
      if (filter !== 'all') {
        url += `?status=${filter}`;
      }
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProfiles(data);
      }
    } catch (error) {
      console.error('Error fetching profiles:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfiles();
  };

  const updateProfileStatus = async (profileId: string, status: string, note?: string) => {
    try {
      const body: any = { status };
      if (note) body.modification_note = note;

      const response = await fetch(`${API_URL}/api/admin/profiles/${profileId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        Alert.alert('Success', `Profile ${status}`);
        fetchProfiles();
      } else {
        Alert.alert(t.errorOccurred, 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert(t.errorOccurred, 'Network error');
    }
  };

  const handleApprove = (profileId: string) => {
    Alert.alert(
      t.approve,
      'Are you sure you want to approve this profile?',
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.approve, onPress: () => updateProfileStatus(profileId, 'approved') },
      ]
    );
  };

  const handleReject = (profileId: string) => {
    Alert.alert(
      t.reject,
      'Are you sure you want to reject this profile?',
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.reject, style: 'destructive', onPress: () => updateProfileStatus(profileId, 'rejected') },
      ]
    );
  };

  const handleRequestModification = (profileId: string) => {
    setSelectedProfile(profileId);
    setModificationNote('');
    setShowNoteModal(true);
  };

  const submitModificationRequest = () => {
    if (!modificationNote.trim()) {
      Alert.alert(t.errorOccurred, 'Please enter a modification note');
      return;
    }
    if (selectedProfile) {
      updateProfileStatus(selectedProfile, 'needs_modification', modificationNote);
    }
    setShowNoteModal(false);
    setSelectedProfile(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#4CAF50';
      case 'rejected': return '#F44336';
      case 'needs_modification': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return t.approved;
      case 'rejected': return t.rejected;
      case 'needs_modification': return t.needsModification;
      default: return t.pending;
    }
  };

  const renderProfileCard = ({ item }: { item: Profile }) => {
    const photo = item.photos && item.photos.length > 0 ? item.photos[0] : null;

    return (
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <NaksheedarFrame imageUri={photo} size={70} borderWidth={6} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{item.personal_info.name}</Text>
            <Text style={styles.profileDetails}>
              {item.personal_info.gender} | {item.address.district}
            </Text>
            {item.personal_info.religion && (
              <Text style={styles.profileReligion}>{item.personal_info.religion}</Text>
            )}
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </View>
          </View>
          <View style={styles.createdBadge}>
            <Text style={styles.createdText}>{item.created_by === 'editor' ? 'Editor' : 'User'}</Text>
          </View>
        </View>

        {item.modification_note && (
          <View style={styles.noteContainer}>
            <Ionicons name="alert-circle" size={16} color="#FF9800" />
            <Text style={styles.noteText}>{item.modification_note}</Text>
          </View>
        )}

        {item.biodata_image && (
          <View style={styles.biodataPreview}>
            <Text style={styles.biodataLabel}>Biodata Image:</Text>
            <Image source={{ uri: item.biodata_image }} style={styles.biodataThumb} resizeMode="cover" />
          </View>
        )}

        {item.status === 'pending' && (
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.actionButton, styles.approveButton]} onPress={() => handleApprove(item.id)}>
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>{t.approve}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.modifyButton]} onPress={() => handleRequestModification(item.id)}>
              <Ionicons name="create" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Modify</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.rejectButton]} onPress={() => handleReject(item.id)}>
              <Ionicons name="close" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>{t.reject}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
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
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {(['pending', 'approved', 'rejected', 'all'] as const).map((f) => (
          <TouchableOpacity key={f} style={[styles.filterButton, filter === f && styles.filterButtonActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={profiles}
        renderItem={renderProfileCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#8B4513']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No profiles found</Text>
          </View>
        }
      />

      {/* Modification Note Modal */}
      <Modal visible={showNoteModal} animationType="slide" transparent={true} onRequestClose={() => setShowNoteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t.requestModification}</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="Enter modification suggestion..."
              value={modificationNote}
              onChangeText={setModificationNote}
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowNoteModal(false)}>
                <Text style={styles.modalCancelText}>{t.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmit} onPress={submitModificationRequest}>
                <Text style={styles.modalSubmitText}>{t.submit}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  filterContainer: { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#eee', gap: 8 },
  filterButton: { flex: 1, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f0f0f0', alignItems: 'center' },
  filterButtonActive: { backgroundColor: '#8B4513' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#666' },
  filterTextActive: { color: '#fff' },
  listContent: { padding: 16 },
  profileCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  profileHeader: { flexDirection: 'row', alignItems: 'center' },
  profileInfo: { flex: 1, marginLeft: 12 },
  profileName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  profileDetails: { fontSize: 13, color: '#666', marginTop: 2 },
  profileReligion: { fontSize: 12, color: '#E91E63', marginTop: 2 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 6 },
  statusText: { fontSize: 11, fontWeight: 'bold', color: '#fff' },
  createdBadge: { backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  createdText: { fontSize: 10, color: '#666' },
  noteContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', padding: 12, borderRadius: 8, marginTop: 12, gap: 8 },
  noteText: { flex: 1, fontSize: 13, color: '#E65100' },
  biodataPreview: { marginTop: 12 },
  biodataLabel: { fontSize: 12, color: '#666', marginBottom: 8 },
  biodataThumb: { width: '100%', height: 150, borderRadius: 8 },
  actions: { flexDirection: 'row', marginTop: 16, gap: 8 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 8, gap: 4 },
  approveButton: { backgroundColor: '#4CAF50' },
  modifyButton: { backgroundColor: '#FF9800' },
  rejectButton: { backgroundColor: '#F44336' },
  actionButtonText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  emptyContainer: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  noteInput: { backgroundColor: '#f5f5f5', borderRadius: 12, padding: 16, fontSize: 16, height: 120, textAlignVertical: 'top' },
  modalActions: { flexDirection: 'row', marginTop: 16, gap: 12 },
  modalCancel: { flex: 1, paddingVertical: 14, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', alignItems: 'center' },
  modalCancelText: { fontSize: 16, color: '#666' },
  modalSubmit: { flex: 1, paddingVertical: 14, borderRadius: 8, backgroundColor: '#8B4513', alignItems: 'center' },
  modalSubmitText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});

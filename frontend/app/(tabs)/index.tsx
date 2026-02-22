import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Platform,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import NaksheedarFrame from '../../src/components/NaksheedarFrame';
import { MAHARASHTRA_DISTRICTS } from '../../src/constants/districts';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Profile {
  id: string;
  personal_info: {
    name: string;
    dob: string;
    gender: string;
    religion?: string;
    education?: string;
    occupation?: string;
    height?: string;
    marital_status: string;
  };
  photos: string[];
  biodata_image?: string;
  address: {
    district: string;
    village_town?: string;
  };
  hobbies: string[];
}

function calculateAge(dob: string): number {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export default function BrowseScreen() {
  const { user, token, t } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);
  const router = useRouter();

  const fetchProfiles = useCallback(async () => {
    try {
      let url = `${API_URL}/api/profiles`;
      if (selectedDistrict) {
        url += `?district=${encodeURIComponent(selectedDistrict)}`;
      }
      
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setProfiles(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching profiles:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDistrict, token]);

  useEffect(() => {
    if (token) {
      fetchProfiles();
    }
  }, [fetchProfiles, token]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfiles();
  };

  const renderProfileCard = ({ item }: { item: Profile }) => {
    const age = calculateAge(item.personal_info.dob);
    const photo = item.photos && item.photos.length > 0 ? item.photos[0] : null;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/profile/${item.id}`)}
        activeOpacity={0.8}
      >
        <View style={styles.cardImageContainer}>
          <NaksheedarFrame imageUri={photo} size={140} borderWidth={10} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardName}>{item.personal_info.name}</Text>
          <Text style={styles.cardInfo}>
            {age} {t.years} | {item.personal_info.height || 'N/A'}
          </Text>
          <Text style={styles.cardLocation}>
            <Ionicons name="location" size={12} color="#666" />
            {' '}{item.address.district}
          </Text>
          {item.personal_info.occupation && (
            <Text style={styles.cardOccupation}>
              <Ionicons name="briefcase" size={12} color="#666" />
              {' '}{item.personal_info.occupation}
            </Text>
          )}
          {item.personal_info.religion && (
            <Text style={styles.cardReligion}>{item.personal_info.religion}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E63" />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {/* District Filter */}
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setShowDistrictPicker(true)}
      >
        <Ionicons name="filter" size={18} color="#E91E63" />
        <Text style={styles.filterButtonText}>
          {selectedDistrict || t.filterByDistrict}
        </Text>
        <Ionicons name="chevron-down" size={18} color="#E91E63" />
      </TouchableOpacity>

      {/* Paywall Banner */}
      {user && !user.is_paid && (
        <TouchableOpacity
          style={styles.paywallBanner}
          onPress={() => router.push('/payment')}
        >
          <Ionicons name="lock-closed" size={18} color="#fff" />
          <Text style={styles.paywallText}>{t.accountLocked}</Text>
          <Text style={styles.paywallButton}>{t.activateAccount}</Text>
        </TouchableOpacity>
      )}

      {profiles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>{t.noProfiles}</Text>
          <Text style={styles.emptySubtext}>{t.beFirst}</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push('/(tabs)/create')}
          >
            <Text style={styles.createButtonText}>{t.createProfile}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={profiles}
          renderItem={renderProfileCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#E91E63']} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* District Picker Modal */}
      <Modal
        visible={showDistrictPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDistrictPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.selectDistrict}</Text>
              <TouchableOpacity onPress={() => setShowDistrictPicker(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.districtOption}
              onPress={() => {
                setSelectedDistrict('');
                setShowDistrictPicker(false);
              }}
            >
              <Text style={[styles.districtText, !selectedDistrict && styles.districtTextActive]}>
                {t.all}
              </Text>
            </TouchableOpacity>
            <ScrollView style={styles.districtList}>
              {MAHARASHTRA_DISTRICTS.map((district) => (
                <TouchableOpacity
                  key={district}
                  style={styles.districtOption}
                  onPress={() => {
                    setSelectedDistrict(district);
                    setShowDistrictPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.districtText,
                      selectedDistrict === district && styles.districtTextActive,
                    ]}
                  >
                    {district}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E91E63',
    gap: 8,
  },
  filterButtonText: {
    fontSize: 15,
    color: '#E91E63',
    fontWeight: '600',
  },
  paywallBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C9A227',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  paywallText: {
    flex: 1,
    fontSize: 13,
    color: '#fff',
  },
  paywallButton: {
    fontSize: 13,
    color: '#fff',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  listContainer: {
    padding: 8,
  },
  card: {
    flex: 1,
    margin: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    maxWidth: '47%',
    alignItems: 'center',
    paddingTop: 12,
  },
  cardImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    padding: 12,
    width: '100%',
  },
  cardName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  cardInfo: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    textAlign: 'center',
  },
  cardLocation: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
    textAlign: 'center',
  },
  cardOccupation: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
    textAlign: 'center',
  },
  cardReligion: {
    fontSize: 10,
    color: '#E91E63',
    marginTop: 4,
    fontWeight: '500',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  createButton: {
    marginTop: 24,
    backgroundColor: '#E91E63',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  districtList: {
    maxHeight: 400,
  },
  districtOption: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  districtText: {
    fontSize: 16,
    color: '#333',
  },
  districtTextActive: {
    color: '#E91E63',
    fontWeight: '600',
  },
});

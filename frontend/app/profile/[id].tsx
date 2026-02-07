import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const { width } = Dimensions.get('window');

interface Profile {
  id: string;
  personal_info: {
    name: string;
    dob: string;
    gender: string;
    religion?: string;
    caste?: string;
    education?: string;
    occupation?: string;
    income?: string;
    height?: string;
    marital_status: string;
  };
  photos: string[];
  address: {
    street?: string;
    city: string;
    state: string;
    country: string;
    pincode?: string;
  };
  hobbies: string[];
  relatives: {
    name: string;
    relation: string;
    occupation?: string;
    phone?: string;
  }[];
  contact: {
    phone: string;
    email?: string;
  };
  about_me?: string;
  partner_preference?: string;
  created_at: string;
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

export default function ProfileDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/profiles/${id}`);
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else {
        Alert.alert('Error', 'Profile not found');
        router.back();
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (profile?.contact.phone) {
      Linking.openURL(`tel:${profile.contact.phone}`);
    }
  };

  const handleEmail = () => {
    if (profile?.contact.email) {
      Linking.openURL(`mailto:${profile.contact.email}`);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E63" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Profile not found</Text>
      </View>
    );
  }

  const age = calculateAge(profile.personal_info.dob);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Photo Gallery */}
        <View style={styles.photoGallery}>
          {profile.photos && profile.photos.length > 0 ? (
            <>
              <Image
                source={{ uri: profile.photos[currentPhotoIndex] }}
                style={styles.mainPhoto}
              />
              {profile.photos.length > 1 && (
                <View style={styles.photoIndicators}>
                  {profile.photos.map((_, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.photoIndicator,
                        index === currentPhotoIndex && styles.photoIndicatorActive,
                      ]}
                      onPress={() => setCurrentPhotoIndex(index)}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.noPhoto}>
              <Ionicons name="person" size={100} color="#ccc" />
            </View>
          )}
        </View>

        {/* Basic Info */}
        <View style={styles.basicInfo}>
          <Text style={styles.name}>{profile.personal_info.name}</Text>
          <Text style={styles.ageLocation}>
            {age} yrs | {profile.address.city}, {profile.address.state}
          </Text>
        </View>

        {/* Quick Info Cards */}
        <View style={styles.quickInfoContainer}>
          <View style={styles.quickInfoCard}>
            <Ionicons name="person-outline" size={20} color="#E91E63" />
            <Text style={styles.quickInfoLabel}>Height</Text>
            <Text style={styles.quickInfoValue}>{profile.personal_info.height || 'N/A'}</Text>
          </View>
          <View style={styles.quickInfoCard}>
            <Ionicons name="heart-outline" size={20} color="#E91E63" />
            <Text style={styles.quickInfoLabel}>Status</Text>
            <Text style={styles.quickInfoValue}>{profile.personal_info.marital_status}</Text>
          </View>
          <View style={styles.quickInfoCard}>
            <Ionicons name="school-outline" size={20} color="#E91E63" />
            <Text style={styles.quickInfoLabel}>Education</Text>
            <Text style={styles.quickInfoValue} numberOfLines={1}>
              {profile.personal_info.education || 'N/A'}
            </Text>
          </View>
        </View>

        {/* About Me */}
        {profile.about_me && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Me</Text>
            <Text style={styles.sectionText}>{profile.about_me}</Text>
          </View>
        )}

        {/* Personal Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Gender</Text>
              <Text style={styles.detailValue}>{profile.personal_info.gender}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Religion</Text>
              <Text style={styles.detailValue}>{profile.personal_info.religion || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Caste</Text>
              <Text style={styles.detailValue}>{profile.personal_info.caste || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Occupation</Text>
              <Text style={styles.detailValue}>{profile.personal_info.occupation || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Income</Text>
              <Text style={styles.detailValue}>{profile.personal_info.income || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Date of Birth</Text>
              <Text style={styles.detailValue}>{profile.personal_info.dob}</Text>
            </View>
          </View>
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Address</Text>
          <View style={styles.addressCard}>
            <Ionicons name="location" size={20} color="#E91E63" />
            <Text style={styles.addressText}>
              {profile.address.street && `${profile.address.street}, `}
              {profile.address.city}, {profile.address.state}, {profile.address.country}
              {profile.address.pincode && ` - ${profile.address.pincode}`}
            </Text>
          </View>
        </View>

        {/* Hobbies */}
        {profile.hobbies && profile.hobbies.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hobbies & Interests</Text>
            <View style={styles.hobbiesContainer}>
              {profile.hobbies.map((hobby, index) => (
                <View key={index} style={styles.hobbyTag}>
                  <Text style={styles.hobbyText}>{hobby}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Family Details */}
        {profile.relatives && profile.relatives.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Family Details</Text>
            {profile.relatives.map((relative, index) => (
              <View key={index} style={styles.relativeCard}>
                <View style={styles.relativeAvatar}>
                  <Ionicons name="person" size={24} color="#E91E63" />
                </View>
                <View style={styles.relativeInfo}>
                  <Text style={styles.relativeName}>{relative.name}</Text>
                  <Text style={styles.relativeRelation}>{relative.relation}</Text>
                  {relative.occupation && (
                    <Text style={styles.relativeDetail}>{relative.occupation}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Partner Preference */}
        {profile.partner_preference && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Partner Preference</Text>
            <Text style={styles.sectionText}>{profile.partner_preference}</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Contact Buttons */}
      <View style={styles.contactContainer}>
        <TouchableOpacity style={styles.callButton} onPress={handleCall}>
          <Ionicons name="call" size={22} color="#fff" />
          <Text style={styles.contactButtonText}>Call</Text>
        </TouchableOpacity>
        {profile.contact.email && (
          <TouchableOpacity style={styles.emailButton} onPress={handleEmail}>
            <Ionicons name="mail" size={22} color="#E91E63" />
            <Text style={styles.emailButtonText}>Email</Text>
          </TouchableOpacity>
        )}
      </View>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  photoGallery: {
    width: width,
    height: width,
    backgroundColor: '#f0f0f0',
  },
  mainPhoto: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noPhoto: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  photoIndicators: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  photoIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  photoIndicatorActive: {
    backgroundColor: '#fff',
    width: 24,
  },
  basicInfo: {
    padding: 20,
    backgroundColor: '#fff',
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
  },
  ageLocation: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  quickInfoContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  quickInfoCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FDE8EF',
    padding: 12,
    borderRadius: 12,
  },
  quickInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
  },
  quickInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  sectionText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailItem: {
    width: '50%',
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 13,
    color: '#999',
  },
  detailValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
    marginTop: 2,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  hobbiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  hobbyTag: {
    backgroundColor: '#FDE8EF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  hobbyText: {
    fontSize: 14,
    color: '#E91E63',
    fontWeight: '500',
  },
  relativeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  relativeAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FDE8EF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  relativeInfo: {
    flex: 1,
    marginLeft: 16,
  },
  relativeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  relativeRelation: {
    fontSize: 14,
    color: '#E91E63',
    marginTop: 2,
  },
  relativeDetail: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  contactContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E91E63',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  emailButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E91E63',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
  },
  emailButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E91E63',
  },
});

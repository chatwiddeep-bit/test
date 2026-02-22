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
import { useAuth } from '../../src/context/AuthContext';
import NaksheedarFrame from '../../src/components/NaksheedarFrame';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const { width } = Dimensions.get('window');

interface Profile {
  id: string;
  user_id?: string;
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
  biodata_image?: string;
  address: {
    district: string;
    village_town?: string;
    full_address?: string;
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
    whatsapp?: string;
  };
  about_me?: string;
  partner_preference?: string;
  status: string;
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
  const { user, token, t } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const isPaid = user?.is_paid || false;

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/profiles/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else {
        Alert.alert(t.errorOccurred, 'Profile not found');
        router.back();
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      Alert.alert(t.errorOccurred, 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (!isPaid) {
      router.push('/payment');
      return;
    }
    if (profile?.contact.phone && profile.contact.phone !== '*******') {
      Linking.openURL(`tel:${profile.contact.phone}`);
    }
  };

  const handleWhatsApp = () => {
    if (!isPaid) {
      router.push('/payment');
      return;
    }
    const number = profile?.contact.whatsapp || profile?.contact.phone;
    if (number && number !== '*******') {
      Linking.openURL(`https://wa.me/${number.replace('+', '')}`);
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
  const isContactLocked = profile.contact.phone === '*******';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.myProfile}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Biodata Image (if uploaded by editor) */}
        {profile.biodata_image && (
          <View style={styles.biodataContainer}>
            <Image source={{ uri: profile.biodata_image }} style={styles.biodataImage} resizeMode="contain" />
          </View>
        )}

        {/* Photo Gallery with Naksheedar Frame */}
        {!profile.biodata_image && (
          <View style={styles.photoGallery}>
            {profile.photos && profile.photos.length > 0 ? (
              <>
                <View style={styles.mainPhotoContainer}>
                  <NaksheedarFrame imageUri={profile.photos[currentPhotoIndex]} size={width - 40} borderWidth={16} />
                </View>
                {profile.photos.length > 1 && (
                  <View style={styles.thumbnailContainer}>
                    {profile.photos.map((photo, index) => (
                      <TouchableOpacity key={index} onPress={() => setCurrentPhotoIndex(index)} style={[styles.thumbnail, index === currentPhotoIndex && styles.thumbnailActive]}>
                        <Image source={{ uri: photo }} style={styles.thumbnailImage} />
                      </TouchableOpacity>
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
        )}

        {/* Basic Info */}
        <View style={styles.basicInfo}>
          <Text style={styles.name}>{profile.personal_info.name}</Text>
          <Text style={styles.ageLocation}>
            {age} {t.years} | {profile.address.district}
          </Text>
          {profile.personal_info.religion && (
            <Text style={styles.religion}>{profile.personal_info.religion}</Text>
          )}
        </View>

        {/* Quick Info Cards */}
        <View style={styles.quickInfoContainer}>
          <View style={styles.quickInfoCard}>
            <Ionicons name="person-outline" size={20} color="#E91E63" />
            <Text style={styles.quickInfoLabel}>{t.height}</Text>
            <Text style={styles.quickInfoValue}>{profile.personal_info.height || 'N/A'}</Text>
          </View>
          <View style={styles.quickInfoCard}>
            <Ionicons name="heart-outline" size={20} color="#E91E63" />
            <Text style={styles.quickInfoLabel}>{t.maritalStatus}</Text>
            <Text style={styles.quickInfoValue} numberOfLines={1}>{profile.personal_info.marital_status}</Text>
          </View>
          <View style={styles.quickInfoCard}>
            <Ionicons name="school-outline" size={20} color="#E91E63" />
            <Text style={styles.quickInfoLabel}>{t.education}</Text>
            <Text style={styles.quickInfoValue} numberOfLines={1}>{profile.personal_info.education || 'N/A'}</Text>
          </View>
        </View>

        {/* Contact Locked Banner */}
        {isContactLocked && (
          <TouchableOpacity style={styles.lockedBanner} onPress={() => router.push('/payment')}>
            <Ionicons name="lock-closed" size={20} color="#fff" />
            <Text style={styles.lockedText}>{t.accountLocked}</Text>
            <Text style={styles.lockedButton}>{t.activateAccount}</Text>
          </TouchableOpacity>
        )}

        {/* About Me */}
        {profile.about_me && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.aboutMe}</Text>
            <Text style={styles.sectionText}>{profile.about_me}</Text>
          </View>
        )}

        {/* Personal Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.personalInfo}</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t.gender}</Text>
              <Text style={styles.detailValue}>{profile.personal_info.gender}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t.religion}</Text>
              <Text style={styles.detailValue}>{profile.personal_info.religion || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t.caste}</Text>
              <Text style={styles.detailValue}>{profile.personal_info.caste || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t.occupation}</Text>
              <Text style={styles.detailValue}>{profile.personal_info.occupation || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t.income}</Text>
              <Text style={styles.detailValue}>{profile.personal_info.income || 'N/A'}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{t.dateOfBirth}</Text>
              <Text style={styles.detailValue}>{profile.personal_info.dob}</Text>
            </View>
          </View>
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.addressDetails}</Text>
          <View style={styles.addressCard}>
            <Ionicons name="location" size={20} color="#E91E63" />
            <Text style={styles.addressText}>
              {profile.address.village_town && `${profile.address.village_town}, `}
              {profile.address.district}
              {isPaid && profile.address.full_address && `\n${profile.address.full_address}`}
            </Text>
          </View>
        </View>

        {/* Hobbies */}
        {profile.hobbies && profile.hobbies.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.hobbies}</Text>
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
            <Text style={styles.sectionTitle}>{t.familyMembers}</Text>
            {profile.relatives.map((relative, index) => (
              <View key={index} style={styles.relativeCard}>
                <View style={styles.relativeAvatar}>
                  <Ionicons name="person" size={24} color="#E91E63" />
                </View>
                <View style={styles.relativeInfo}>
                  <Text style={styles.relativeName}>{relative.name}</Text>
                  <Text style={styles.relativeRelation}>{relative.relation}</Text>
                  {relative.occupation && <Text style={styles.relativeDetail}>{relative.occupation}</Text>}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Partner Preference */}
        {profile.partner_preference && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.partnerPreference}</Text>
            <Text style={styles.sectionText}>{profile.partner_preference}</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Contact Buttons */}
      <View style={styles.contactContainer}>
        <TouchableOpacity style={styles.callButton} onPress={handleCall}>
          {isContactLocked ? (
            <Ionicons name="lock-closed" size={22} color="#fff" />
          ) : (
            <Ionicons name="call" size={22} color="#fff" />
          )}
          <Text style={styles.contactButtonText}>{t.call}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsApp}>
          {isContactLocked ? (
            <Ionicons name="lock-closed" size={22} color="#25D366" />
          ) : (
            <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
          )}
          <Text style={styles.whatsappButtonText}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  biodataContainer: { backgroundColor: '#fff', padding: 16 },
  biodataImage: { width: '100%', height: width * 1.4 },
  photoGallery: { alignItems: 'center', paddingVertical: 20, backgroundColor: '#fff' },
  mainPhotoContainer: { marginBottom: 16 },
  thumbnailContainer: { flexDirection: 'row', gap: 12 },
  thumbnail: { width: 60, height: 60, borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  thumbnailActive: { borderColor: '#E91E63' },
  thumbnailImage: { width: '100%', height: '100%' },
  noPhoto: { width: width - 40, height: width - 40, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 12 },
  basicInfo: { padding: 20, backgroundColor: '#fff', alignItems: 'center' },
  name: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  ageLocation: { fontSize: 16, color: '#666', marginTop: 4 },
  religion: { fontSize: 14, color: '#E91E63', marginTop: 4, fontWeight: '600' },
  quickInfoContainer: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', gap: 12 },
  quickInfoCard: { flex: 1, alignItems: 'center', backgroundColor: '#FDE8EF', padding: 12, borderRadius: 12 },
  quickInfoLabel: { fontSize: 11, color: '#666', marginTop: 6 },
  quickInfoValue: { fontSize: 13, fontWeight: '600', color: '#333', marginTop: 2, textAlign: 'center' },
  lockedBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#C9A227', marginHorizontal: 16, marginTop: 12, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, gap: 8 },
  lockedText: { flex: 1, fontSize: 13, color: '#fff' },
  lockedButton: { fontSize: 13, color: '#fff', fontWeight: 'bold', textDecorationLine: 'underline' },
  section: { backgroundColor: '#fff', padding: 20, marginTop: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  sectionText: { fontSize: 15, color: '#555', lineHeight: 22 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  detailItem: { width: '50%', marginBottom: 16 },
  detailLabel: { fontSize: 12, color: '#999' },
  detailValue: { fontSize: 15, color: '#333', fontWeight: '500', marginTop: 2 },
  addressCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#f8f8f8', padding: 16, borderRadius: 12, gap: 12 },
  addressText: { flex: 1, fontSize: 15, color: '#555', lineHeight: 22 },
  hobbiesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  hobbyTag: { backgroundColor: '#FDE8EF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  hobbyText: { fontSize: 14, color: '#E91E63', fontWeight: '500' },
  relativeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f8f8', padding: 16, borderRadius: 12, marginBottom: 12 },
  relativeAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FDE8EF', justifyContent: 'center', alignItems: 'center' },
  relativeInfo: { flex: 1, marginLeft: 16 },
  relativeName: { fontSize: 16, fontWeight: '600', color: '#333' },
  relativeRelation: { fontSize: 14, color: '#E91E63', marginTop: 2 },
  relativeDetail: { fontSize: 13, color: '#666', marginTop: 2 },
  contactContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', gap: 12 },
  callButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E91E63', paddingVertical: 14, borderRadius: 25, gap: 8 },
  contactButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  whatsappButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#25D366', paddingVertical: 14, borderRadius: 25, gap: 8 },
  whatsappButtonText: { fontSize: 16, fontWeight: 'bold', color: '#25D366' },
});

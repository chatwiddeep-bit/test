import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { MAHARASHTRA_DISTRICTS } from '../../src/constants/districts';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function EditorCreateProfileScreen() {
  const { token, t } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);
  const [useBiodataImage, setUseBiodataImage] = useState(false);

  // Personal Info
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [religion, setReligion] = useState('');
  const [caste, setCaste] = useState('');
  const [education, setEducation] = useState('');
  const [occupation, setOccupation] = useState('');
  const [income, setIncome] = useState('');
  const [height, setHeight] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('Never Married');

  // Contact & Address
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [villageTown, setVillageTown] = useState('');

  // Images
  const [photos, setPhotos] = useState<string[]>([]);
  const [biodataImage, setBiodataImage] = useState<string | null>(null);

  const pickPhoto = async () => {
    if (photos.length >= 3) {
      Alert.alert(t.errorOccurred, t.photoLimit);
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(t.errorOccurred, 'Please allow access to photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setPhotos([...photos, base64Image]);
    }
  };

  const pickBiodataImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(t.errorOccurred, 'Please allow access to photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setBiodataImage(base64Image);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert(t.errorOccurred, 'Name is required');
      return;
    }
    if (!gender) {
      Alert.alert(t.errorOccurred, 'Gender is required');
      return;
    }
    if (!district) {
      Alert.alert(t.errorOccurred, 'District is required');
      return;
    }
    if (!phone.trim()) {
      Alert.alert(t.errorOccurred, 'Phone is required');
      return;
    }

    setLoading(true);
    try {
      const profileData = {
        personal_info: {
          name,
          dob: dob || '1990-01-01',
          gender,
          religion,
          caste,
          education,
          occupation,
          income,
          height,
          marital_status: maritalStatus,
        },
        hobbies: [],
        address: {
          district,
          village_town: villageTown,
        },
        relatives: [],
        contact: {
          phone,
        },
        photos: useBiodataImage ? [] : photos,
        biodata_image: useBiodataImage ? biodataImage : null,
      };

      const response = await fetch(`${API_URL}/api/admin/profiles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      if (response.ok) {
        Alert.alert('Success', 'Profile created and approved!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        const error = await response.json();
        Alert.alert(t.errorOccurred, error.detail || 'Failed to create profile');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      Alert.alert(t.errorOccurred, 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Profile Type Toggle */}
          <View style={styles.typeToggle}>
            <TouchableOpacity
              style={[styles.typeButton, !useBiodataImage && styles.typeButtonActive]}
              onPress={() => setUseBiodataImage(false)}
            >
              <Ionicons name="camera" size={20} color={!useBiodataImage ? '#fff' : '#8B4513'} />
              <Text style={[styles.typeButtonText, !useBiodataImage && styles.typeButtonTextActive]}>
                {t.photos}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeButton, useBiodataImage && styles.typeButtonActive]}
              onPress={() => setUseBiodataImage(true)}
            >
              <Ionicons name="document" size={20} color={useBiodataImage ? '#fff' : '#8B4513'} />
              <Text style={[styles.typeButtonText, useBiodataImage && styles.typeButtonTextActive]}>
                {t.biodataImage}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Photos or Biodata Image */}
          {useBiodataImage ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t.uploadBiodata}</Text>
              <Text style={styles.sectionSubtitle}>Upload physical biodata/photograph image</Text>
              {biodataImage ? (
                <View style={styles.biodataContainer}>
                  <Image source={{ uri: biodataImage }} style={styles.biodataImage} resizeMode="contain" />
                  <TouchableOpacity style={styles.removeButton} onPress={() => setBiodataImage(null)}>
                    <Ionicons name="close-circle" size={30} color="#F44336" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.uploadButton} onPress={pickBiodataImage}>
                  <Ionicons name="cloud-upload" size={40} color="#8B4513" />
                  <Text style={styles.uploadText}>{t.uploadBiodata}</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t.photos}</Text>
              <Text style={styles.sectionSubtitle}>{t.photoLimit}</Text>
              <View style={styles.photoGrid}>
                {photos.map((photo, index) => (
                  <View key={index} style={styles.photoContainer}>
                    <Image source={{ uri: photo }} style={styles.photo} />
                    <TouchableOpacity style={styles.removePhotoButton} onPress={() => removePhoto(index)}>
                      <Ionicons name="close-circle" size={24} color="#F44336" />
                    </TouchableOpacity>
                  </View>
                ))}
                {photos.length < 3 && (
                  <TouchableOpacity style={styles.addPhotoButton} onPress={pickPhoto}>
                    <Ionicons name="camera" size={32} color="#8B4513" />
                    <Text style={styles.addPhotoText}>{t.addPhoto}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Basic Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.personalInfo}</Text>

            <Text style={styles.label}>{t.name} *</Text>
            <TextInput style={styles.input} placeholder={t.name} value={name} onChangeText={setName} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.gender} *</Text>
            <View style={styles.genderContainer}>
              {[{ key: 'Male', label: t.male }, { key: 'Female', label: t.female }].map((g) => (
                <TouchableOpacity key={g.key} style={[styles.genderButton, gender === g.key && styles.genderButtonActive]} onPress={() => setGender(g.key)}>
                  <Ionicons name={g.key === 'Male' ? 'male' : 'female'} size={20} color={gender === g.key ? '#fff' : '#8B4513'} />
                  <Text style={[styles.genderText, gender === g.key && styles.genderTextActive]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>{t.dateOfBirth}</Text>
            <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={dob} onChangeText={setDob} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.religion}</Text>
            <TextInput style={styles.input} placeholder={t.religion} value={religion} onChangeText={setReligion} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.caste}</Text>
            <TextInput style={styles.input} placeholder={t.caste} value={caste} onChangeText={setCaste} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.height}</Text>
            <TextInput style={styles.input} placeholder={'5\'8"'} value={height} onChangeText={setHeight} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.education}</Text>
            <TextInput style={styles.input} placeholder={t.education} value={education} onChangeText={setEducation} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.occupation}</Text>
            <TextInput style={styles.input} placeholder={t.occupation} value={occupation} onChangeText={setOccupation} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.income}</Text>
            <TextInput style={styles.input} placeholder="e.g., 10-15 LPA" value={income} onChangeText={setIncome} placeholderTextColor="#999" />
          </View>

          {/* Address & Contact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.addressDetails}</Text>

            <Text style={styles.label}>{t.district} *</Text>
            <TouchableOpacity style={styles.selectButton} onPress={() => setShowDistrictPicker(true)}>
              <Text style={[styles.selectButtonText, !district && styles.selectButtonPlaceholder]}>{district || t.selectDistrict}</Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>

            <Text style={styles.label}>{t.villageTown}</Text>
            <TextInput style={styles.input} placeholder={t.villageTown} value={villageTown} onChangeText={setVillageTown} placeholderTextColor="#999" />

            <Text style={styles.label}>{t.phone} *</Text>
            <TextInput style={styles.input} placeholder={t.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#999" />
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>{t.submit}</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* District Picker Modal */}
      <Modal visible={showDistrictPicker} animationType="slide" transparent={true} onRequestClose={() => setShowDistrictPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.selectDistrict}</Text>
              <TouchableOpacity onPress={() => setShowDistrictPicker(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.districtList}>
              {MAHARASHTRA_DISTRICTS.map((d) => (
                <TouchableOpacity key={d} style={styles.districtOption} onPress={() => { setDistrict(d); setShowDistrictPicker(false); }}>
                  <Text style={[styles.districtText, district === d && styles.districtTextActive]}>{d}</Text>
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
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  keyboardView: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  typeToggle: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 4, marginBottom: 16 },
  typeButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10, gap: 8 },
  typeButtonActive: { backgroundColor: '#8B4513' },
  typeButtonText: { fontSize: 14, fontWeight: '600', color: '#8B4513' },
  typeButtonTextActive: { color: '#fff' },
  section: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  sectionSubtitle: { fontSize: 13, color: '#666', marginBottom: 16 },
  biodataContainer: { position: 'relative' },
  biodataImage: { width: '100%', height: 300, borderRadius: 12 },
  removeButton: { position: 'absolute', top: 8, right: 8 },
  uploadButton: { alignItems: 'center', justifyContent: 'center', height: 150, borderWidth: 2, borderColor: '#8B4513', borderStyle: 'dashed', borderRadius: 12, backgroundColor: '#FFF8F0' },
  uploadText: { fontSize: 14, color: '#8B4513', marginTop: 8 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  photoContainer: { position: 'relative' },
  photo: { width: 100, height: 100, borderRadius: 12 },
  removePhotoButton: { position: 'absolute', top: -8, right: -8 },
  addPhotoButton: { width: 100, height: 100, borderRadius: 12, borderWidth: 2, borderColor: '#8B4513', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF8F0' },
  addPhotoText: { fontSize: 12, color: '#8B4513', marginTop: 4 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#f8f8f8', borderWidth: 1, borderColor: '#eee', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: '#333' },
  genderContainer: { flexDirection: 'row', gap: 12 },
  genderButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 10, borderWidth: 2, borderColor: '#8B4513', gap: 8 },
  genderButtonActive: { backgroundColor: '#8B4513' },
  genderText: { fontSize: 16, fontWeight: '600', color: '#8B4513' },
  genderTextActive: { color: '#fff' },
  selectButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8f8f8', borderWidth: 1, borderColor: '#eee', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14 },
  selectButtonText: { fontSize: 16, color: '#333' },
  selectButtonPlaceholder: { color: '#999' },
  submitButton: { backgroundColor: '#8B4513', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  submitButtonText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  districtList: { maxHeight: 400 },
  districtOption: { paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  districtText: { fontSize: 16, color: '#333' },
  districtTextActive: { color: '#8B4513', fontWeight: '600' },
});

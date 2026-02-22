import React, { useState, useEffect } from 'react';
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

interface RelativeInfo {
  name: string;
  relation: string;
  occupation: string;
  phone: string;
}

export default function CreateProfileScreen() {
  const { token, t, user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [existingProfile, setExistingProfile] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);

  // Personal Info
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState(user?.gender || '');
  const [religion, setReligion] = useState('');
  const [caste, setCaste] = useState('');
  const [education, setEducation] = useState('');
  const [occupation, setOccupation] = useState('');
  const [income, setIncome] = useState('');
  const [height, setHeight] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('Never Married');
  const [aboutMe, setAboutMe] = useState('');
  const [partnerPreference, setPartnerPreference] = useState('');

  // Contact Info
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [whatsapp, setWhatsapp] = useState('');

  // Address Info
  const [district, setDistrict] = useState('');
  const [villageTown, setVillageTown] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  // Hobbies
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [hobbyInput, setHobbyInput] = useState('');

  // Relatives
  const [relatives, setRelatives] = useState<RelativeInfo[]>([]);
  const [relativeName, setRelativeName] = useState('');
  const [relativeRelation, setRelativeRelation] = useState('');
  const [relativeOccupation, setRelativeOccupation] = useState('');
  const [relativePhone, setRelativePhone] = useState('');

  // Photos (max 3)
  const [photos, setPhotos] = useState<string[]>([]);

  useEffect(() => {
    checkExistingProfile();
  }, []);

  const checkExistingProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/profiles/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.id) {
          setExistingProfile(true);
          // Pre-fill form with existing data
          setName(data.personal_info.name);
          setDob(data.personal_info.dob);
          setGender(data.personal_info.gender);
          setReligion(data.personal_info.religion || '');
          setCaste(data.personal_info.caste || '');
          setEducation(data.personal_info.education || '');
          setOccupation(data.personal_info.occupation || '');
          setIncome(data.personal_info.income || '');
          setHeight(data.personal_info.height || '');
          setMaritalStatus(data.personal_info.marital_status || 'Never Married');
          setAboutMe(data.about_me || '');
          setPartnerPreference(data.partner_preference || '');
          setPhone(data.contact.phone || '');
          setEmail(data.contact.email || '');
          setWhatsapp(data.contact.whatsapp || '');
          setDistrict(data.address.district || '');
          setVillageTown(data.address.village_town || '');
          setFullAddress(data.address.full_address || '');
          setHobbies(data.hobbies || []);
          setRelatives(data.relatives || []);
          setPhotos(data.photos || []);
        }
      }
    } catch (error) {
      console.error('Error checking profile:', error);
    }
  };

  const addHobby = () => {
    if (hobbyInput.trim()) {
      setHobbies([...hobbies, hobbyInput.trim()]);
      setHobbyInput('');
    }
  };

  const removeHobby = (index: number) => {
    setHobbies(hobbies.filter((_, i) => i !== index));
  };

  const addRelative = () => {
    if (relativeName.trim() && relativeRelation.trim()) {
      setRelatives([
        ...relatives,
        {
          name: relativeName.trim(),
          relation: relativeRelation.trim(),
          occupation: relativeOccupation.trim(),
          phone: relativePhone.trim(),
        },
      ]);
      setRelativeName('');
      setRelativeRelation('');
      setRelativeOccupation('');
      setRelativePhone('');
    }
  };

  const removeRelative = (index: number) => {
    setRelatives(relatives.filter((_, i) => i !== index));
  };

  const pickImage = async () => {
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

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const validateStep1 = () => {
    if (!name.trim()) {
      Alert.alert(t.errorOccurred, 'Please enter your name');
      return false;
    }
    if (!dob.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      Alert.alert(t.errorOccurred, 'Please enter date of birth (YYYY-MM-DD format)');
      return false;
    }
    if (!gender) {
      Alert.alert(t.errorOccurred, 'Please select your gender');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!district) {
      Alert.alert(t.errorOccurred, 'Please select a district');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!phone.trim()) {
      Alert.alert(t.errorOccurred, 'Please enter phone number');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;

    setLoading(true);
    try {
      const profileData = {
        personal_info: {
          name,
          dob,
          gender,
          religion,
          caste,
          education,
          occupation,
          income,
          height,
          marital_status: maritalStatus,
        },
        hobbies,
        address: {
          district,
          village_town: villageTown,
          full_address: fullAddress,
        },
        relatives,
        contact: {
          phone,
          email,
          whatsapp,
        },
        photos,
        about_me: aboutMe,
        partner_preference: partnerPreference,
      };

      const response = await fetch(`${API_URL}/api/profiles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      if (response.ok) {
        Alert.alert(t.profileCreated, t.pending, [
          { text: 'OK', onPress: () => router.push('/(tabs)') },
        ]);
      } else {
        const error = await response.json();
        Alert.alert(t.errorOccurred, error.detail || 'Failed to create profile');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      Alert.alert(t.errorOccurred, 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepContainer}>
      {[1, 2, 3, 4, 5].map((step) => (
        <View key={step} style={styles.stepWrapper}>
          <View style={[styles.stepCircle, currentStep >= step && styles.stepCircleActive]}>
            <Text style={[styles.stepNumber, currentStep >= step && styles.stepNumberActive]}>
              {step}
            </Text>
          </View>
          {step < 5 && <View style={[styles.stepLine, currentStep > step && styles.stepLineActive]} />}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>{t.personalInfo}</Text>
      
      <Text style={styles.label}>{t.name} *</Text>
      <TextInput
        style={styles.input}
        placeholder={t.name}
        value={name}
        onChangeText={setName}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>{t.dateOfBirth} * (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="1990-01-15"
        value={dob}
        onChangeText={setDob}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>{t.gender} *</Text>
      <View style={styles.radioContainer}>
        {[{ key: 'Male', label: t.male }, { key: 'Female', label: t.female }].map((g) => (
          <TouchableOpacity
            key={g.key}
            style={[styles.radioButton, gender === g.key && styles.radioButtonActive]}
            onPress={() => setGender(g.key)}
          >
            <Text style={[styles.radioText, gender === g.key && styles.radioTextActive]}>{g.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>{t.maritalStatus}</Text>
      <View style={styles.radioContainer}>
        {[
          { key: 'Never Married', label: t.neverMarried },
          { key: 'Divorced', label: t.divorced },
          { key: 'Widowed', label: t.widowed },
        ].map((status) => (
          <TouchableOpacity
            key={status.key}
            style={[styles.radioButton, maritalStatus === status.key && styles.radioButtonActive]}
            onPress={() => setMaritalStatus(status.key)}
          >
            <Text style={[styles.radioText, maritalStatus === status.key && styles.radioTextActive]}>
              {status.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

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
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>{t.addressDetails}</Text>

      <Text style={styles.label}>{t.district} *</Text>
      <TouchableOpacity style={styles.selectButton} onPress={() => setShowDistrictPicker(true)}>
        <Text style={[styles.selectButtonText, !district && styles.selectButtonPlaceholder]}>
          {district || t.selectDistrict}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#666" />
      </TouchableOpacity>

      <Text style={styles.label}>{t.villageTown}</Text>
      <TextInput style={styles.input} placeholder={t.villageTown} value={villageTown} onChangeText={setVillageTown} placeholderTextColor="#999" />

      <Text style={styles.label}>{t.fullAddress}</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder={t.fullAddress}
        value={fullAddress}
        onChangeText={setFullAddress}
        multiline
        numberOfLines={3}
        placeholderTextColor="#999"
      />
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>{t.contactInfo}</Text>

      <Text style={styles.label}>{t.phone} *</Text>
      <TextInput style={styles.input} placeholder={t.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#999" />

      <Text style={styles.label}>{t.whatsapp}</Text>
      <TextInput style={styles.input} placeholder={t.whatsapp} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" placeholderTextColor="#999" />

      <Text style={styles.label}>{t.email}</Text>
      <TextInput style={styles.input} placeholder={t.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#999" />

      <Text style={styles.label}>{t.aboutMe}</Text>
      <TextInput style={[styles.input, styles.textArea]} placeholder={t.aboutMe} value={aboutMe} onChangeText={setAboutMe} multiline numberOfLines={4} placeholderTextColor="#999" />

      <Text style={styles.label}>{t.partnerPreference}</Text>
      <TextInput style={[styles.input, styles.textArea]} placeholder={t.partnerPreference} value={partnerPreference} onChangeText={setPartnerPreference} multiline numberOfLines={4} placeholderTextColor="#999" />
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>{t.hobbiesFamily}</Text>

      <Text style={styles.label}>{t.hobbies}</Text>
      <View style={styles.addContainer}>
        <TextInput style={[styles.input, styles.addInput]} placeholder={t.addHobby} value={hobbyInput} onChangeText={setHobbyInput} placeholderTextColor="#999" />
        <TouchableOpacity style={styles.addButton} onPress={addHobby}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <View style={styles.tagContainer}>
        {hobbies.map((hobby, index) => (
          <View key={index} style={styles.tag}>
            <Text style={styles.tagText}>{hobby}</Text>
            <TouchableOpacity onPress={() => removeHobby(index)}>
              <Ionicons name="close-circle" size={18} color="#E91E63" />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <Text style={[styles.label, { marginTop: 24 }]}>{t.familyMembers}</Text>
      <TextInput style={styles.input} placeholder={t.name} value={relativeName} onChangeText={setRelativeName} placeholderTextColor="#999" />
      <TextInput style={styles.input} placeholder={t.relation} value={relativeRelation} onChangeText={setRelativeRelation} placeholderTextColor="#999" />
      <TextInput style={styles.input} placeholder={t.occupation} value={relativeOccupation} onChangeText={setRelativeOccupation} placeholderTextColor="#999" />
      <TextInput style={styles.input} placeholder={t.phone} value={relativePhone} onChangeText={setRelativePhone} keyboardType="phone-pad" placeholderTextColor="#999" />
      <TouchableOpacity style={styles.addRelativeButton} onPress={addRelative}>
        <Ionicons name="person-add" size={18} color="#fff" />
        <Text style={styles.addRelativeButtonText}>{t.addFamilyMember}</Text>
      </TouchableOpacity>

      {relatives.map((relative, index) => (
        <View key={index} style={styles.relativeCard}>
          <View style={styles.relativeInfo}>
            <Text style={styles.relativeName}>{relative.name}</Text>
            <Text style={styles.relativeDetail}>{relative.relation}</Text>
          </View>
          <TouchableOpacity onPress={() => removeRelative(index)}>
            <Ionicons name="trash" size={20} color="#E91E63" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>{t.photos}</Text>
      <Text style={styles.photoSubtitle}>{t.photoLimit}</Text>

      <View style={styles.photoGrid}>
        {photos.map((photo, index) => (
          <View key={index} style={styles.photoContainer}>
            <Image source={{ uri: photo }} style={styles.photo} />
            <TouchableOpacity style={styles.removePhoto} onPress={() => removePhoto(index)}>
              <Ionicons name="close-circle" size={24} color="#E91E63" />
            </TouchableOpacity>
          </View>
        ))}
        {photos.length < 3 && (
          <TouchableOpacity style={styles.addPhotoButton} onPress={pickImage}>
            <Ionicons name="camera" size={32} color="#E91E63" />
            <Text style={styles.addPhotoText}>{t.addPhoto}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const handleNext = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {renderStepIndicator()}
        
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}
        </ScrollView>

        <View style={styles.buttonContainer}>
          {currentStep > 1 && (
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={20} color="#E91E63" />
              <Text style={styles.backButtonText}>{t.back}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.nextButton, currentStep === 1 && styles.nextButtonFull]} onPress={handleNext} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.nextButtonText}>{currentStep === 5 ? t.submit : t.next}</Text>
                {currentStep < 5 && <Ionicons name="arrow-forward" size={20} color="#fff" />}
              </>
            )}
          </TouchableOpacity>
        </View>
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
  stepContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  stepWrapper: { flexDirection: 'row', alignItems: 'center' },
  stepCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#ddd', justifyContent: 'center', alignItems: 'center' },
  stepCircleActive: { backgroundColor: '#E91E63' },
  stepNumber: { fontSize: 14, fontWeight: 'bold', color: '#999' },
  stepNumberActive: { color: '#fff' },
  stepLine: { width: 30, height: 3, backgroundColor: '#ddd', marginHorizontal: 4 },
  stepLineActive: { backgroundColor: '#E91E63' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 20 },
  stepContent: { padding: 20 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: '#333' },
  textArea: { height: 100, textAlignVertical: 'top' },
  radioContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  radioButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff' },
  radioButtonActive: { borderColor: '#E91E63', backgroundColor: '#FDE8EF' },
  radioText: { fontSize: 14, color: '#666' },
  radioTextActive: { color: '#E91E63', fontWeight: '600' },
  selectButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14 },
  selectButtonText: { fontSize: 16, color: '#333' },
  selectButtonPlaceholder: { color: '#999' },
  addContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  addInput: { flex: 1 },
  addButton: { backgroundColor: '#E91E63', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  tagContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  tag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDE8EF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  tagText: { fontSize: 14, color: '#E91E63' },
  addRelativeButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E91E63', padding: 14, borderRadius: 10, marginTop: 12, gap: 8 },
  addRelativeButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  relativeCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 10, marginTop: 12, borderWidth: 1, borderColor: '#eee' },
  relativeInfo: { flex: 1 },
  relativeName: { fontSize: 16, fontWeight: '600', color: '#333' },
  relativeDetail: { fontSize: 14, color: '#666', marginTop: 2 },
  photoSubtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  photoContainer: { position: 'relative' },
  photo: { width: 100, height: 100, borderRadius: 12 },
  removePhoto: { position: 'absolute', top: -8, right: -8, backgroundColor: '#fff', borderRadius: 12 },
  addPhotoButton: { width: 100, height: 100, borderRadius: 12, borderWidth: 2, borderColor: '#E91E63', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', backgroundColor: '#FDE8EF' },
  addPhotoText: { fontSize: 12, color: '#E91E63', marginTop: 4 },
  buttonContainer: { flexDirection: 'row', padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', gap: 12 },
  backButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 25, borderWidth: 2, borderColor: '#E91E63', gap: 8 },
  backButtonText: { fontSize: 16, fontWeight: '600', color: '#E91E63' },
  nextButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E91E63', paddingVertical: 14, borderRadius: 25, gap: 8 },
  nextButtonFull: { flex: 1 },
  nextButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  districtList: { maxHeight: 400 },
  districtOption: { paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  districtText: { fontSize: 16, color: '#333' },
  districtTextActive: { color: '#E91E63', fontWeight: '600' },
});

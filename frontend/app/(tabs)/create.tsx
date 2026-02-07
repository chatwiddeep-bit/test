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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface RelativeInfo {
  name: string;
  relation: string;
  occupation: string;
  phone: string;
}

export default function CreateProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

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
  const [aboutMe, setAboutMe] = useState('');
  const [partnerPreference, setPartnerPreference] = useState('');

  // Contact Info
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Address Info
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [pincode, setPincode] = useState('');

  // Hobbies
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [hobbyInput, setHobbyInput] = useState('');

  // Relatives
  const [relatives, setRelatives] = useState<RelativeInfo[]>([]);
  const [relativeName, setRelativeName] = useState('');
  const [relativeRelation, setRelativeRelation] = useState('');
  const [relativeOccupation, setRelativeOccupation] = useState('');
  const [relativePhone, setRelativePhone] = useState('');

  // Photos
  const [photos, setPhotos] = useState<string[]>([]);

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
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to photos to add images.');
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
      Alert.alert('Required', 'Please enter your name');
      return false;
    }
    if (!dob.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      Alert.alert('Required', 'Please enter date of birth (YYYY-MM-DD format)');
      return false;
    }
    if (!gender) {
      Alert.alert('Required', 'Please select your gender');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!city.trim() || !state.trim()) {
      Alert.alert('Required', 'Please enter city and state');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!phone.trim()) {
      Alert.alert('Required', 'Please enter phone number');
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
          street,
          city,
          state,
          country,
          pincode,
        },
        relatives,
        contact: {
          phone,
          email,
        },
        photos,
        about_me: aboutMe,
        partner_preference: partnerPreference,
      };

      const response = await fetch(`${API_URL}/api/profiles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (response.ok) {
        Alert.alert('Success', 'Profile created successfully!', [
          { text: 'OK', onPress: () => router.push('/(tabs)') },
        ]);
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'Failed to create profile');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      Alert.alert('Error', 'Network error. Please try again.');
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
      <Text style={styles.sectionTitle}>Personal Information</Text>
      
      <Text style={styles.label}>Full Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Date of Birth * (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="1990-01-15"
        value={dob}
        onChangeText={setDob}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Gender *</Text>
      <View style={styles.radioContainer}>
        {['Male', 'Female', 'Other'].map((g) => (
          <TouchableOpacity
            key={g}
            style={[styles.radioButton, gender === g && styles.radioButtonActive]}
            onPress={() => setGender(g)}
          >
            <Text style={[styles.radioText, gender === g && styles.radioTextActive]}>{g}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Marital Status</Text>
      <View style={styles.radioContainer}>
        {['Never Married', 'Divorced', 'Widowed'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[styles.radioButton, maritalStatus === status && styles.radioButtonActive]}
            onPress={() => setMaritalStatus(status)}
          >
            <Text style={[styles.radioText, maritalStatus === status && styles.radioTextActive]}>
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Religion</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your religion"
        value={religion}
        onChangeText={setReligion}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Caste</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your caste"
        value={caste}
        onChangeText={setCaste}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Height</Text>
      <TextInput
        style={styles.input}
        placeholder={'e.g., 5\'8"'}
        value={height}
        onChangeText={setHeight}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Education</Text>
      <TextInput
        style={styles.input}
        placeholder="Highest qualification"
        value={education}
        onChangeText={setEducation}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Occupation</Text>
      <TextInput
        style={styles.input}
        placeholder="Your occupation"
        value={occupation}
        onChangeText={setOccupation}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Annual Income</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 10-15 LPA"
        value={income}
        onChangeText={setIncome}
        placeholderTextColor="#999"
      />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Address Details</Text>

      <Text style={styles.label}>Street Address</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter street address"
        value={street}
        onChangeText={setStreet}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>City *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter city"
        value={city}
        onChangeText={setCity}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>State *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter state"
        value={state}
        onChangeText={setState}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Country</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter country"
        value={country}
        onChangeText={setCountry}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Pincode</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter pincode"
        value={pincode}
        onChangeText={setPincode}
        keyboardType="numeric"
        placeholderTextColor="#999"
      />
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Contact & About Me</Text>

      <Text style={styles.label}>Phone Number *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter email address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>About Me</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Tell us about yourself..."
        value={aboutMe}
        onChangeText={setAboutMe}
        multiline
        numberOfLines={4}
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Partner Preference</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Describe your ideal partner..."
        value={partnerPreference}
        onChangeText={setPartnerPreference}
        multiline
        numberOfLines={4}
        placeholderTextColor="#999"
      />
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Hobbies & Relatives</Text>

      {/* Hobbies Section */}
      <Text style={styles.label}>Hobbies</Text>
      <View style={styles.addContainer}>
        <TextInput
          style={[styles.input, styles.addInput]}
          placeholder="Add a hobby"
          value={hobbyInput}
          onChangeText={setHobbyInput}
          placeholderTextColor="#999"
        />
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

      {/* Relatives Section */}
      <Text style={[styles.label, { marginTop: 24 }]}>Family Members</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Name"
        value={relativeName}
        onChangeText={setRelativeName}
        placeholderTextColor="#999"
      />
      <TextInput
        style={styles.input}
        placeholder="Relation (e.g., Father, Mother)"
        value={relativeRelation}
        onChangeText={setRelativeRelation}
        placeholderTextColor="#999"
      />
      <TextInput
        style={styles.input}
        placeholder="Occupation"
        value={relativeOccupation}
        onChangeText={setRelativeOccupation}
        placeholderTextColor="#999"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone"
        value={relativePhone}
        onChangeText={setRelativePhone}
        keyboardType="phone-pad"
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={styles.addRelativeButton} onPress={addRelative}>
        <Ionicons name="person-add" size={18} color="#fff" />
        <Text style={styles.addRelativeButtonText}>Add Family Member</Text>
      </TouchableOpacity>

      {relatives.map((relative, index) => (
        <View key={index} style={styles.relativeCard}>
          <View style={styles.relativeInfo}>
            <Text style={styles.relativeName}>{relative.name}</Text>
            <Text style={styles.relativeDetail}>{relative.relation}</Text>
            {relative.occupation && <Text style={styles.relativeDetail}>{relative.occupation}</Text>}
            {relative.phone && <Text style={styles.relativeDetail}>{relative.phone}</Text>}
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
      <Text style={styles.sectionTitle}>Photos</Text>
      <Text style={styles.photoSubtitle}>Add photos to make your profile stand out</Text>

      <View style={styles.photoGrid}>
        {photos.map((photo, index) => (
          <View key={index} style={styles.photoContainer}>
            <Image source={{ uri: photo }} style={styles.photo} />
            <TouchableOpacity style={styles.removePhoto} onPress={() => removePhoto(index)}>
              <Ionicons name="close-circle" size={24} color="#E91E63" />
            </TouchableOpacity>
          </View>
        ))}
        {photos.length < 5 && (
          <TouchableOpacity style={styles.addPhotoButton} onPress={pickImage}>
            <Ionicons name="camera" size={32} color="#E91E63" />
            <Text style={styles.addPhotoText}>Add Photo</Text>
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
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {renderStepIndicator()}
        
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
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
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextButton, currentStep === 1 && styles.nextButtonFull]}
            onPress={handleNext}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.nextButtonText}>
                  {currentStep === 5 ? 'Submit' : 'Next'}
                </Text>
                {currentStep < 5 && <Ionicons name="arrow-forward" size={20} color="#fff" />}
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  stepContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleActive: {
    backgroundColor: '#E91E63',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#999',
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLine: {
    width: 30,
    height: 3,
    backgroundColor: '#ddd',
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: '#E91E63',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  stepContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  radioContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  radioButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  radioButtonActive: {
    borderColor: '#E91E63',
    backgroundColor: '#FDE8EF',
  },
  radioText: {
    fontSize: 14,
    color: '#666',
  },
  radioTextActive: {
    color: '#E91E63',
    fontWeight: '600',
  },
  addContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addInput: {
    flex: 1,
  },
  addButton: {
    backgroundColor: '#E91E63',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDE8EF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#E91E63',
  },
  addRelativeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E91E63',
    padding: 14,
    borderRadius: 10,
    marginTop: 12,
    gap: 8,
  },
  addRelativeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  relativeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  relativeInfo: {
    flex: 1,
  },
  relativeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  relativeDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  photoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoContainer: {
    position: 'relative',
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  removePhoto: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  addPhotoButton: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E91E63',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FDE8EF',
  },
  addPhotoText: {
    fontSize: 12,
    color: '#E91E63',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#E91E63',
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E91E63',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E91E63',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 8,
  },
  nextButtonFull: {
    flex: 1,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});

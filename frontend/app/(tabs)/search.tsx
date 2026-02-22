import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import NaksheedarFrame from '../../src/components/NaksheedarFrame';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Profile {
  id: string;
  personal_info: {
    name: string;
    dob: string;
    gender: string;
    occupation?: string;
  };
  photos: string[];
  address: {
    district: string;
  };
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

export default function SearchScreen() {
  const { token, t } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const router = useRouter();

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    Keyboard.dismiss();
    setLoading(true);
    setSearched(true);
    
    try {
      const response = await fetch(
        `${API_URL}/api/profiles/search/${encodeURIComponent(searchQuery.trim())}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();
      setResults(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderResultCard = ({ item }: { item: Profile }) => {
    const age = calculateAge(item.personal_info.dob);
    const photo = item.photos && item.photos.length > 0 ? item.photos[0] : null;

    return (
      <TouchableOpacity
        style={styles.resultCard}
        onPress={() => router.push(`/profile/${item.id}`)}
        activeOpacity={0.8}
      >
        <NaksheedarFrame imageUri={photo} size={70} borderWidth={6} />
        <View style={styles.resultContent}>
          <Text style={styles.resultName}>{item.personal_info.name}</Text>
          <Text style={styles.resultInfo}>
            {age} {t.years} | {item.personal_info.gender}
          </Text>
          <Text style={styles.resultLocation}>
            <Ionicons name="location" size={12} color="#666" />
            {' '}{item.address.district}
          </Text>
          {item.personal_info.occupation && (
            <Text style={styles.resultOccupation}>
              <Ionicons name="briefcase" size={12} color="#666" />
              {' '}{item.personal_info.occupation}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={24} color="#ccc" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              placeholderTextColor="#999"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>{t.search}</Text>
          </TouchableOpacity>
        </View>

        {/* Results */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#E91E63" />
            <Text style={styles.loadingText}>{t.loading}</Text>
          </View>
        ) : !searched ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={80} color="#ddd" />
            <Text style={styles.emptyTitle}>{t.findMatch}</Text>
            <Text style={styles.emptyText}>{t.searchPlaceholder}</Text>
          </View>
        ) : results.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="sad-outline" size={80} color="#ddd" />
            <Text style={styles.emptyTitle}>{t.noResults}</Text>
            <Text style={styles.emptyText}>{t.tryDifferent}</Text>
          </View>
        ) : (
          <FlatList
            data={results}
            renderItem={renderResultCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.resultsList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  keyboardView: { flex: 1 },
  searchContainer: { flexDirection: 'row', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee', gap: 12 },
  searchInputContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f5', borderRadius: 12, paddingHorizontal: 12, gap: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, color: '#333' },
  searchButton: { backgroundColor: '#E91E63', paddingHorizontal: 20, borderRadius: 12, justifyContent: 'center' },
  searchButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginTop: 16 },
  emptyText: { fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center' },
  resultsList: { padding: 16 },
  resultCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  resultContent: { flex: 1, marginLeft: 16 },
  resultName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  resultInfo: { fontSize: 14, color: '#666', marginTop: 2 },
  resultLocation: { fontSize: 13, color: '#666', marginTop: 2 },
  resultOccupation: { fontSize: 13, color: '#666', marginTop: 2 },
});

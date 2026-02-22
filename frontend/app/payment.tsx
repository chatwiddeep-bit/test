import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface PaymentInfo {
  upi_id: string;
  whatsapp_number: string;
  amount: string;
  message: string;
}

export default function PaymentScreen() {
  const { t, token } = useAuth();
  const router = useRouter();
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentInfo();
  }, []);

  const fetchPaymentInfo = async () => {
    try {
      const response = await fetch(`${API_URL}/api/payment-info`);
      const data = await response.json();
      setPaymentInfo(data);
    } catch (error) {
      console.error('Error fetching payment info:', error);
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = () => {
    if (paymentInfo?.whatsapp_number) {
      const message = encodeURIComponent(
        `Hi, I have made the payment of ₹${paymentInfo.amount} for Matrimony App activation. Please verify and activate my account.`
      );
      Linking.openURL(`https://wa.me/${paymentInfo.whatsapp_number.replace('+', '')}?text=${message}`);
    }
  };

  const copyUPI = () => {
    // In a real app, you'd use Clipboard API
    // For now, we'll just show the UPI ID prominently
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E63" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.activateAccount}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Premium Badge */}
        <View style={styles.premiumBadge}>
          <Ionicons name="diamond" size={50} color="#C9A227" />
          <Text style={styles.premiumTitle}>Premium Access</Text>
          <Text style={styles.premiumPrice}>₹{paymentInfo?.amount || '499'}</Text>
          <Text style={styles.premiumSubtitle}>One-time payment</Text>
        </View>

        {/* Benefits */}
        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>What you get:</Text>
          <View style={styles.benefit}>
            <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
            <Text style={styles.benefitText}>{t.viewFullProfile}</Text>
          </View>
          <View style={styles.benefit}>
            <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
            <Text style={styles.benefitText}>{t.unlockContact}</Text>
          </View>
          <View style={styles.benefit}>
            <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
            <Text style={styles.benefitText}>View all photos</Text>
          </View>
          <View style={styles.benefit}>
            <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
            <Text style={styles.benefitText}>Unlimited profile views</Text>
          </View>
        </View>

        {/* Payment Instructions */}
        <View style={styles.paymentCard}>
          <Text style={styles.paymentTitle}>{t.payViaUPI}</Text>
          <Text style={styles.paymentInstructions}>{t.paymentInstructions}</Text>

          {/* UPI ID */}
          <View style={styles.upiContainer}>
            <Text style={styles.upiLabel}>UPI ID:</Text>
            <TouchableOpacity style={styles.upiBox} onPress={copyUPI}>
              <Text style={styles.upiId}>{paymentInfo?.upi_id || 'your-upi@paytm'}</Text>
              <Ionicons name="copy" size={20} color="#E91E63" />
            </TouchableOpacity>
          </View>

          {/* Amount */}
          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>Amount:</Text>
            <Text style={styles.amountValue}>₹{paymentInfo?.amount || '499'}</Text>
          </View>
        </View>

        {/* WhatsApp Button */}
        <TouchableOpacity style={styles.whatsappButton} onPress={openWhatsApp}>
          <Ionicons name="logo-whatsapp" size={24} color="#fff" />
          <Text style={styles.whatsappButtonText}>{t.sendScreenshot}</Text>
        </TouchableOpacity>

        {/* Note */}
        <View style={styles.noteCard}>
          <Ionicons name="information-circle" size={20} color="#666" />
          <Text style={styles.noteText}>
            After payment, your account will be activated within 24 hours once our team verifies the payment.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  content: { padding: 20 },
  premiumBadge: { alignItems: 'center', backgroundColor: '#FFF8E7', borderRadius: 20, padding: 30, marginBottom: 20, borderWidth: 2, borderColor: '#C9A227' },
  premiumTitle: { fontSize: 24, fontWeight: 'bold', color: '#8B4513', marginTop: 12 },
  premiumPrice: { fontSize: 40, fontWeight: 'bold', color: '#C9A227', marginTop: 8 },
  premiumSubtitle: { fontSize: 14, color: '#A67C52', marginTop: 4 },
  benefitsCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20 },
  benefitsTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  benefit: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  benefitText: { fontSize: 15, color: '#555' },
  paymentCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20 },
  paymentTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  paymentInstructions: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 20 },
  upiContainer: { marginBottom: 16 },
  upiLabel: { fontSize: 14, color: '#666', marginBottom: 8 },
  upiBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FDE8EF', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E91E63' },
  upiId: { fontSize: 18, fontWeight: 'bold', color: '#E91E63' },
  amountContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amountLabel: { fontSize: 14, color: '#666' },
  amountValue: { fontSize: 24, fontWeight: 'bold', color: '#E91E63' },
  whatsappButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#25D366', padding: 18, borderRadius: 12, marginBottom: 20, gap: 12 },
  whatsappButtonText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  noteCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#f8f8f8', padding: 16, borderRadius: 12, gap: 12 },
  noteText: { flex: 1, fontSize: 13, color: '#666', lineHeight: 18 },
});

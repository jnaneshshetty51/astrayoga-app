import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function VerificationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ name?: string; phone?: string; email?: string; password?: string }>();
  const { showToast } = useApp();

  const [otp, setOtp] = useState('7890');
  const [loading, setLoading] = useState(false);

  const handleVerify = () => {
    if (otp.length < 4) {
      showToast('Please enter a 4-digit verification code.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      showToast('Contact verified successfully!');
      router.push({
        pathname: '/(auth)/profile-setup',
        params: {
          name: params.name || 'Jnanesh Shetty',
          phone: params.phone || '+91 98456 47939',
          email: params.email || 'jnanesh@astrayoga.com',
          password: params.password || 'password123',
        },
      });
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
        </Pressable>
        <Text style={styles.headerTitle}>Verification</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.headingGroup}>
          <Text style={styles.title}>Verify Contact</Text>
          <Text style={styles.subtitle}>
            Enter the 4-digit OTP code sent to{' '}
            <Text style={styles.boldText}>{params.phone || params.email || '+91 98450 12345'}</Text>
          </Text>
        </View>

        <View style={styles.otpBoxContainer}>
          <TextInput
            style={styles.otpInput}
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={4}
            placeholder="0000"
            placeholderTextColor={Palette.charcoalLight}
          />
          <Text style={styles.hintText}>Demo OTP pre-filled: 7890</Text>
        </View>

        <Pressable
          style={[styles.submitBtn, loading && styles.disabledBtn]}
          onPress={handleVerify}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={Palette.pureWhite} />
          ) : (
            <>
              <Text style={styles.submitBtnText}>Verify & Proceed</Text>
              <Ionicons name="checkmark-circle" size={18} color={Palette.pureWhite} />
            </>
          )}
        </Pressable>

        <Pressable style={styles.resendBtn} onPress={() => showToast('New OTP code sent.')}>
          <Text style={styles.resendText}>Didn't receive code? Resend OTP</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    gap: Spacing.three,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.pureWhite,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  container: {
    flex: 1,
    padding: Spacing.five,
    justifyContent: 'center',
    gap: Spacing.four,
  },
  headingGroup: {
    gap: 6,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.charcoalMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  otpBoxContainer: {
    alignItems: 'center',
    gap: 8,
    marginVertical: Spacing.two,
  },
  otpInput: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 2,
    borderColor: Palette.mutedSage,
    borderRadius: BorderRadius.lg,
    fontSize: 32,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    textAlign: 'center',
    letterSpacing: 16,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    width: 220,
    ...Shadows,
  },
  hintText: {
    fontSize: 12,
    color: Palette.mutedSage,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three + 2,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadows,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  resendBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  resendText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
});

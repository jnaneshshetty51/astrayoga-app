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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { showToast } = useApp();

  const [step, setStep] = useState<'REQUEST' | 'OTP' | 'NEW_PASSWORD'>('REQUEST');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [otp, setOtp] = useState('7890');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRequestOtp = () => {
    setErrorMsg(null);
    if (!emailOrPhone.trim()) {
      setErrorMsg('Please enter your registered email or phone number.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('OTP');
      showToast('Verification OTP sent.');
    }, 600);
  };

  const handleVerifyOtp = () => {
    setErrorMsg(null);
    if (otp.length < 4) {
      setErrorMsg('Please enter valid 4-digit code.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('NEW_PASSWORD');
    }, 600);
  };

  const handleResetPassword = () => {
    setErrorMsg(null);
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      showToast('Password updated successfully!');
      router.replace('/(auth)/login');
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
        </Pressable>
        <Text style={styles.headerTitle}>Reset Password</Text>
      </View>

      <View style={styles.container}>
        {step === 'REQUEST' && (
          <>
            <View style={styles.headingGroup}>
              <Text style={styles.title}>Forgot Password?</Text>
              <Text style={styles.subtitle}>
                Enter your registered email or phone number to receive a recovery code.
              </Text>
            </View>

            {errorMsg && (
              <View style={styles.errorCard}>
                <Ionicons name="alert-circle-outline" size={16} color={Palette.earthyTerracotta} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email or Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="ananya@example.com or +91 98450 12345"
                placeholderTextColor={Palette.charcoalLight}
                value={emailOrPhone}
                onChangeText={setEmailOrPhone}
                autoCapitalize="none"
              />
            </View>

            <Pressable
              style={[styles.submitBtn, loading && styles.disabledBtn]}
              onPress={handleRequestOtp}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color={Palette.pureWhite} />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>Send Verification OTP</Text>
                  <Ionicons name="paper-plane-outline" size={18} color={Palette.pureWhite} />
                </>
              )}
            </Pressable>
          </>
        )}

        {step === 'OTP' && (
          <>
            <View style={styles.headingGroup}>
              <Text style={styles.title}>Verify Code</Text>
              <Text style={styles.subtitle}>
                Enter the 4-digit OTP code sent to <Text style={styles.boldText}>{emailOrPhone}</Text>
              </Text>
            </View>

            {errorMsg && (
              <View style={styles.errorCard}>
                <Ionicons name="alert-circle-outline" size={16} color={Palette.earthyTerracotta} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <View style={styles.otpBoxContainer}>
              <TextInput
                style={styles.otpInput}
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={4}
              />
              <Text style={styles.hintText}>Demo OTP pre-filled: 7890</Text>
            </View>

            <Pressable
              style={[styles.submitBtn, loading && styles.disabledBtn]}
              onPress={handleVerifyOtp}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color={Palette.pureWhite} />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>Verify OTP</Text>
                  <Ionicons name="checkmark-circle-outline" size={18} color={Palette.pureWhite} />
                </>
              )}
            </Pressable>
          </>
        )}

        {step === 'NEW_PASSWORD' && (
          <>
            <View style={styles.headingGroup}>
              <Text style={styles.title}>Create New Password</Text>
              <Text style={styles.subtitle}>Choose a strong password for your studio pass account.</Text>
            </View>

            {errorMsg && (
              <View style={styles.errorCard}>
                <Ionicons name="alert-circle-outline" size={16} color={Palette.earthyTerracotta} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>New Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="At least 6 characters"
                  placeholderTextColor={Palette.charcoalLight}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Confirm New Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Re-enter new password"
                  placeholderTextColor={Palette.charcoalLight}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>
            </View>

            <Pressable
              style={[styles.submitBtn, loading && styles.disabledBtn]}
              onPress={handleResetPassword}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color={Palette.pureWhite} />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>Save & Sign In</Text>
                  <Ionicons name="lock-closed-outline" size={18} color={Palette.pureWhite} />
                </>
              )}
            </Pressable>
          </>
        )}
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
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.charcoalMuted,
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.terracottaLight,
    padding: Spacing.two,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Palette.earthyTerracotta,
  },
  errorText: {
    fontSize: 12,
    color: Palette.earthyTerracotta,
    fontWeight: '600',
  },
  form: {
    gap: Spacing.three,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  input: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    fontSize: 14,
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
});

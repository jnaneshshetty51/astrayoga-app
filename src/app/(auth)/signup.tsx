import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleNext = () => {
    setErrorMsg(null);
    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Please complete all fields to register your studio pass.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password should be at least 6 characters.');
      return;
    }

    setLoading(true);

    // Pass data forward to OTP Verification step
    setTimeout(() => {
      setLoading(false);
      router.push({
        pathname: '/(auth)/verification',
        params: { name, phone, email, password },
      });
    }, 600);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
        </Pressable>
        <Text style={styles.headerTitle}>Create Account</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headingGroup}>
          <Text style={styles.title}>Join AstraYoga</Text>
          <Text style={styles.subtitle}>Register your studio pass to book classes & access memberships.</Text>
        </View>

        {errorMsg && (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={16} color={Palette.earthyTerracotta} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Jnanesh Shetty"
              placeholderTextColor={Palette.charcoalLight}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 98450 12345"
              placeholderTextColor={Palette.charcoalLight}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={Palette.charcoalLight}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="At least 6 characters"
              placeholderTextColor={Palette.charcoalLight}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <Pressable
            style={[styles.submitBtn, loading && styles.disabledBtn]}
            onPress={handleNext}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color={Palette.pureWhite} />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Continue to Verification</Text>
                <Ionicons name="arrow-forward" size={18} color={Palette.pureWhite} />
              </>
            )}
          </Pressable>
        </View>

        <Pressable style={styles.footerLink} onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.footerText}>
            Already registered? <Text style={styles.highlightText}>Sign In</Text>
          </Text>
        </Pressable>
      </ScrollView>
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
  scrollContent: {
    padding: Spacing.five,
    gap: Spacing.four,
  },
  headingGroup: {
    gap: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.charcoalMuted,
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
  submitBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three + 2,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.two,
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
  footerLink: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  footerText: {
    fontSize: 13,
    color: Palette.charcoalMuted,
  },
  highlightText: {
    fontWeight: '700',
    color: Palette.mutedSage,
  },
});

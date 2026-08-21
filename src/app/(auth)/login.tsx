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
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const router = useRouter();
  const { updateUser, showToast } = useApp();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!emailOrPhone.trim() || !password.trim()) {
      setErrorMsg('Please fill in both email/phone and password.');
      return;
    }

    setLoading(true);

    try {
      if (isSupabaseConfigured && emailOrPhone.includes('@')) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailOrPhone.trim(),
          password: password.trim(),
        });
        if (error) throw error;
        if (data.user) {
          await updateUser({
            email: data.user.email,
            name: data.user.user_metadata?.full_name || 'Astra Yogi',
          });
        }
      } else {
        await updateUser({
          email: emailOrPhone.includes('@') ? emailOrPhone.trim() : 'user@astrayoga.com',
          name: 'Astra Yogi',
        });
      }

      showToast('Welcome back to AstraYoga!');
      router.replace('/(tabs)');
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
        </Pressable>
        <Text style={styles.headerTitle}>Sign In</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.headingGroup}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Enter your details to access your studio pass & schedule.</Text>
        </View>

        {errorMsg && (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={16} color={Palette.earthyTerracotta} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email or Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="user@astrayoga.com or +91 98450 12345"
              placeholderTextColor={Palette.charcoalLight}
              value={emailOrPhone}
              onChangeText={setEmailOrPhone}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Password</Text>
              <Pressable onPress={() => showToast('Password reset link sent to email.')}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>
            </View>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Palette.charcoalLight}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <Pressable
            style={[styles.submitBtn, loading && styles.disabledBtn]}
            onPress={handleLogin}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color={Palette.pureWhite} />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Sign In to Shala</Text>
                <Ionicons name="arrow-forward" size={18} color={Palette.pureWhite} />
              </>
            )}
          </Pressable>
        </View>

        <Pressable style={styles.footerLink} onPress={() => router.push('/(auth)/signup')}>
          <Text style={styles.footerText}>
            Don't have an account? <Text style={styles.highlightText}>Create Account</Text>
          </Text>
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
    justifyContent: 'space-between',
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
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.mutedSage,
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

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useApp } from '@/context/AppContext';

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ visible, onClose }) => {
  const { updateUser, showToast } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMessage(null);
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter email and password.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!name.trim()) {
          setErrorMessage('Please enter your full name.');
          setLoading(false);
          return;
        }

        if (isSupabaseConfigured) {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password: password.trim(),
            options: {
              data: {
                full_name: name.trim(),
                phone: phone.trim(),
              },
            },
          });
          if (error) throw error;
        }

        await updateUser({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || '+91 98450 12345',
        });

        showToast('Account created successfully!');
      } else {
        if (isSupabaseConfigured) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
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
            email: email.trim(),
            name: email.split('@')[0],
          });
        }
        showToast('Signed in successfully!');
      }

      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.brandLogoCircle}>
                <Ionicons name="flower" size={20} color={Palette.pureWhite} />
              </View>
              <View>
                <Text style={styles.brandTitle}>AstraYoga Studio</Text>
                <Text style={styles.brandSub}>Single Shala Account Portal</Text>
              </View>
            </View>

            <Pressable onPress={onClose} disabled={loading}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {/* Toggle Mode Pills */}
          <View style={styles.toggleRow}>
            <Pressable
              style={[styles.toggleBtn, mode === 'signin' && styles.activeToggleBtn]}
              onPress={() => {
                setMode('signin');
                setErrorMessage(null);
              }}>
              <Text style={[styles.toggleText, mode === 'signin' && styles.activeToggleText]}>
                Sign In
              </Text>
            </Pressable>

            <Pressable
              style={[styles.toggleBtn, mode === 'signup' && styles.activeToggleBtn]}
              onPress={() => {
                setMode('signup');
                setErrorMessage(null);
              }}>
              <Text style={[styles.toggleText, mode === 'signup' && styles.activeToggleText]}>
                Create Account
              </Text>
            </Pressable>
          </View>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={Palette.earthyTerracotta} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {/* Input Fields */}
          <View style={styles.form}>
            {mode === 'signup' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ananya Sharma"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="+91 98450 12345"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </View>
              </>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="your.email@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>
          </View>

          {/* Action Buttons */}
          <Pressable
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color={Palette.pureWhite} />
            ) : (
              <>
                <Ionicons
                  name={mode === 'signin' ? 'log-in-outline' : 'person-add-outline'}
                  size={18}
                  color={Palette.pureWhite}
                />
                <Text style={styles.submitBtnText}>
                  {mode === 'signin' ? 'Sign In to Shala' : 'Create Studio Profile'}
                </Text>
              </>
            )}
          </Pressable>

          <Pressable style={styles.guestBtn} onPress={onClose} disabled={loading}>
            <Text style={styles.guestBtnText}>Continue as Studio Guest</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Palette.warmIvory,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    ...Shadows,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  brandLogoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Palette.mutedSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  brandSub: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  activeToggleBtn: {
    backgroundColor: Palette.mutedSage,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  activeToggleText: {
    color: Palette.pureWhite,
  },
  errorBox: {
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
    flex: 1,
  },
  form: {
    gap: Spacing.two,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  input: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    fontSize: 14,
    color: Palette.deepCharcoal,
  },
  submitBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.one,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  guestBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.one,
  },
  guestBtnText: {
    fontSize: 12,
    color: Palette.charcoalMuted,
    fontWeight: '600',
  },
});

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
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
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ name?: string; phone?: string; email?: string; password?: string }>();
  const { updateUser, showToast } = useApp();

  const [name, setName] = useState(params.name || 'Jnanesh Shetty');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [age, setAge] = useState('28');
  const [experienceLevel, setExperienceLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [loading, setLoading] = useState(false);

  const handleCompleteSetup = async () => {
    setLoading(true);

    try {
      if (isSupabaseConfigured && params.email && params.password) {
        const { data, error } = await supabase.auth.signUp({
          email: params.email,
          password: params.password,
          options: {
            data: {
              full_name: name,
              phone: params.phone,
              avatar_url: selectedAvatar,
              age: parseInt(age) || 28,
              experience_level: experienceLevel,
            },
          },
        });
        if (error) console.warn('Supabase Auth warning:', error.message);
      }

      await updateUser({
        name: name.trim(),
        email: params.email || 'jnanesh@astrayoga.com',
        phone: params.phone || '+91 98456 47939',
        avatar: selectedAvatar,
        age: parseInt(age) || 28,
        experienceLevel: experienceLevel,
        isOnboarded: true,
      });

      showToast('Profile setup complete! Welcome to AstraYoga.');
      router.replace('/(tabs)');
    } catch (err: any) {
      showToast('Setup completed.');
      router.replace('/(tabs)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headingGroup}>
          <Text style={styles.title}>Profile Setup</Text>
          <Text style={styles.subtitle}>Customize your practitioner profile for studio bookings.</Text>
        </View>

        {/* Profile Photo Selector */}
        <View style={styles.avatarSection}>
          <Text style={styles.sectionLabel}>Choose Avatar</Text>
          <View style={styles.avatarGrid}>
            {AVATAR_OPTIONS.map((uri, idx) => (
              <Pressable
                key={idx}
                style={[
                  styles.avatarWrapper,
                  selectedAvatar === uri && styles.selectedAvatarWrapper,
                ]}
                onPress={() => setSelectedAvatar(uri)}>
                <Image source={{ uri }} style={styles.avatarImg} />
                {selectedAvatar === uri && (
                  <View style={styles.checkBadge}>
                    <Ionicons name="checkmark" size={12} color={Palette.pureWhite} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Inputs */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Display Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Age (Optional)</Text>
            <TextInput
              style={styles.input}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Yoga Experience Level</Text>
            <View style={styles.levelRow}>
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <Pressable
                  key={lvl}
                  style={[
                    styles.levelBtn,
                    experienceLevel === lvl && styles.selectedLevelBtn,
                  ]}
                  onPress={() => setExperienceLevel(lvl)}>
                  <Text
                    style={[
                      styles.levelText,
                      experienceLevel === lvl && styles.selectedLevelText,
                    ]}>
                    {lvl}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <Pressable
          style={[styles.submitBtn, loading && styles.disabledBtn]}
          onPress={handleCompleteSetup}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={Palette.pureWhite} />
          ) : (
            <>
              <Text style={styles.submitBtnText}>Enter AstraYoga Shala</Text>
              <Ionicons name="flower" size={18} color={Palette.pureWhite} />
            </>
          )}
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
  avatarSection: {
    gap: Spacing.two,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  avatarGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatarWrapper: {
    position: 'relative',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: Palette.borderSand,
    padding: 2,
  },
  selectedAvatarWrapper: {
    borderColor: Palette.mutedSage,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  checkBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Palette.mutedSage,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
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
  levelRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  levelBtn: {
    flex: 1,
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  selectedLevelBtn: {
    backgroundColor: Palette.mutedSage,
    borderColor: Palette.mutedSage,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  selectedLevelText: {
    color: Palette.pureWhite,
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
});

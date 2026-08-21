import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { AppLogo } from '@/components/AppLogo';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.container}>
        {/* Brand Hero Visual */}
        <View style={styles.heroWrapper}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
            }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay} />

          <View style={styles.logoBadge}>
            <AppLogo size="md" showText={false} />
          </View>
        </View>

        {/* Welcome Body Content */}
        <View style={styles.content}>
          <Text style={styles.studioTag}>ASTRA YOGA STUDIO</Text>
          <Text style={styles.headline}>Mindful Practice for Modern Living</Text>
          <Text style={styles.subtext}>
            Your official studio pass for daily group classes, private 1-on-1 coaching, & organic yoga gear.
          </Text>

          {/* Action CTAs */}
          <View style={styles.ctaGroup}>
            <Pressable style={styles.primaryBtn} onPress={() => router.push('/(auth)/signup')}>
              <Text style={styles.primaryBtnText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={18} color={Palette.pureWhite} />
            </Pressable>

            <Pressable style={styles.secondaryBtn} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.secondaryBtnText}>Already have an account? Sign In</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  heroWrapper: {
    height: '52%',
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(28, 36, 33, 0.35)',
  },
  logoBadge: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.mutedSage,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows,
  },
  content: {
    flex: 1,
    padding: Spacing.five,
    justifyContent: 'space-between',
  },
  studioTag: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 1.5,
  },
  headline: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  subtext: {
    fontSize: 14,
    color: Palette.charcoalMuted,
    lineHeight: 20,
  },
  ctaGroup: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  primaryBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three + 2,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadows,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  secondaryBtn: {
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
});

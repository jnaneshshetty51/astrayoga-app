import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Palette, Spacing } from '@/constants/theme';

export const AnimatedSplashOverlay: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    // Pulse animation on load
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.05,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto fadeout overlay
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
      });
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        {
          opacity: fadeAnim,
        },
      ]}>
      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.iconCircle}>
          <Ionicons name="flower-outline" size={54} color={Palette.mutedSage} />
        </View>
        <Text style={styles.appName}>AstraYoga</Text>
        <Text style={styles.tagline}>Balance • Harmony • Mindful Movement</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Palette.warmIvory,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99999,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Palette.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
    borderWidth: 1.5,
    borderColor: Palette.borderSand,
  },
  appName: {
    fontSize: 34,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    letterSpacing: 0.8,
    marginBottom: Spacing.one,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '500',
    color: Palette.charcoalMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});

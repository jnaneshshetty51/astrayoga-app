import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette } from '@/constants/theme';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  textColor?: string;
}

export function AppLogo({ size = 'md', showText = true, textColor = Palette.deepCharcoal }: AppLogoProps) {
  const iconSize = size === 'sm' ? 18 : size === 'md' ? 24 : 32;
  const containerSize = size === 'sm' ? 34 : size === 'md' ? 44 : 58;
  const fontSize = size === 'sm' ? 16 : size === 'md' ? 20 : 26;

  return (
    <View style={styles.row}>
      {/* Emblem Frame */}
      <View style={[styles.emblemContainer, { width: containerSize, height: containerSize, borderRadius: containerSize / 2 }]}>
        <Ionicons name="sparkles" size={iconSize} color={Palette.pureWhite} />
      </View>

      {/* Brand Title */}
      {showText && (
        <View style={styles.textContainer}>
          <Text style={[styles.brandTitle, { fontSize, color: textColor }]}>
            ASTRA<Text style={styles.brandAccent}>YOGA</Text>
          </Text>
          <Text style={styles.brandSub}>MINDFUL STUDIO SHALA</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emblemContainer: {
    backgroundColor: Palette.mutedSage,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.borderSand,
    shadowColor: Palette.deepCharcoal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  textContainer: {
    justifyContent: 'center',
  },
  brandTitle: {
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  brandAccent: {
    color: Palette.mutedSage,
    fontWeight: '800',
  },
  brandSub: {
    fontSize: 9,
    fontWeight: '800',
    color: Palette.charcoalLight,
    letterSpacing: 1.2,
    marginTop: -2,
  },
});

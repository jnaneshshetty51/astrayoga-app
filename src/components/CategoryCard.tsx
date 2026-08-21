import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { YogaCategory } from '@/types';

interface CategoryCardProps {
  category: {
    id: YogaCategory;
    name: string;
    icon: string;
    description: string;
    count: number;
    image: string;
  };
  isSelected?: boolean;
  onSelect: (category: YogaCategory) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  isSelected = false,
  onSelect,
}) => {
  return (
    <Pressable
      onPress={() => onSelect(category.id)}
      style={({ pressed }) => [
        styles.card,
        isSelected && styles.selectedCard,
        pressed && styles.pressed,
      ]}>
      <Image source={{ uri: category.image }} style={styles.image} resizeMode="cover" />
      <View style={styles.overlay} />

      <View style={styles.content}>
        <View style={[styles.iconContainer, isSelected && styles.selectedIcon]}>
          <Ionicons
            name={category.icon as any}
            size={20}
            color={isSelected ? Palette.pureWhite : Palette.mutedSage}
          />
        </View>

        <Text style={styles.name}>{category.name}</Text>
        <Text style={styles.countText}>{category.count} classes</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 140,
    height: 120,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
    marginRight: Spacing.two,
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  selectedCard: {
    borderColor: Palette.mutedSage,
    borderWidth: 2,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(28, 36, 33, 0.45)',
  },
  content: {
    padding: Spacing.two,
    justifyContent: 'space-between',
    height: '100%',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.warmIvory,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedIcon: {
    backgroundColor: Palette.mutedSage,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
    letterSpacing: -0.2,
  },
  countText: {
    fontSize: 11,
    color: Palette.softBeige,
    fontWeight: '500',
  },
});

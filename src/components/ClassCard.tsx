import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { YogaClass } from '@/types';
import { useApp } from '@/context/AppContext';

interface ClassCardProps {
  item: YogaClass;
  compact?: boolean;
}

export const ClassCard: React.FC<ClassCardProps> = ({ item, compact = false }) => {
  const router = useRouter();
  const { isClassBooked } = useApp();
  const booked = isClassBooked(item.id);

  const handlePress = () => {
    router.push({
      pathname: '/class/[id]',
      params: { id: item.id },
    });
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        compact ? styles.compactCard : styles.fullCard,
        pressed && styles.pressed,
      ]}>
      {/* Image Banner */}
      <View style={compact ? styles.compactImageContainer : styles.imageContainer}>
        <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" />
        <View style={styles.overlayGradient} />

        {/* Level Tag */}
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{item.level}</Text>
        </View>

        {/* Seat Count Badge */}
        <View style={[styles.seatBadge, item.availableSeats <= 2 && styles.urgentSeatBadge]}>
          <Ionicons
            name="person-outline"
            size={11}
            color={item.availableSeats <= 2 ? Palette.earthyTerracotta : Palette.mutedSage}
          />
          <Text
            style={[
              styles.seatText,
              item.availableSeats <= 2 && { color: Palette.earthyTerracotta },
            ]}>
            {item.availableSeats} left
          </Text>
        </View>
      </View>

      {/* Details Content */}
      <View style={styles.content}>
        <View style={styles.categoryRow}>
          <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
          <View style={styles.dotSeparator} />
          <Ionicons name="time-outline" size={12} color={Palette.charcoalMuted} />
          <Text style={styles.timeText}>{item.durationMinutes}m</Text>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>

        <View style={styles.scheduleRow}>
          <Ionicons name="calendar-outline" size={13} color={Palette.mutedSage} />
          <Text style={styles.scheduleText}>{item.displayDate}</Text>
        </View>

        {/* Instructor & Action */}
        <View style={styles.footer}>
          <View style={styles.instructorRow}>
            <Image source={{ uri: item.instructorAvatar }} style={styles.avatar} />
            <Text style={styles.instructorName} numberOfLines={1}>
              {item.instructorName}
            </Text>
          </View>

          <View style={[styles.actionBtn, booked && styles.bookedBtn]}>
            <Text style={[styles.actionBtnText, booked && styles.bookedBtnText]}>
              {booked ? 'Booked' : 'Book'}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    overflow: 'hidden',
    ...Shadows,
  },
  fullCard: {
    width: '100%',
    marginBottom: Spacing.three,
  },
  compactCard: {
    width: 250,
    marginRight: Spacing.three,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  imageContainer: {
    height: 150,
    width: '100%',
    position: 'relative',
  },
  compactImageContainer: {
    height: 120,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlayGradient: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  levelBadge: {
    position: 'absolute',
    top: Spacing.two,
    left: Spacing.two,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  levelText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.deepCharcoal,
  },
  seatBadge: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.sageLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  urgentSeatBadge: {
    backgroundColor: Palette.terracottaLight,
  },
  seatText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
    letterSpacing: 0.8,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Palette.charcoalLight,
  },
  timeText: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    letterSpacing: -0.2,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  scheduleText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.mutedSage,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Palette.softBeige,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  instructorName: {
    fontSize: 12,
    fontWeight: '500',
    color: Palette.deepCharcoal,
    flex: 1,
  },
  actionBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  bookedBtn: {
    backgroundColor: Palette.sageLight,
    borderWidth: 1,
    borderColor: Palette.mutedSage,
  },
  bookedBtnText: {
    color: Palette.mutedSage,
  },
});

import React from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { INSTRUCTORS } from '@/data/mockYogaData';
import { useApp } from '@/context/AppContext';

export default function ClassDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { classes, bookClass, isClassBooked } = useApp();

  const classItem = classes.find((c) => c.id === id);

  if (!classItem) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Class not found.</Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const booked = isClassBooked(classItem.id);
  const instructor = INSTRUCTORS[classItem.instructorId] || {
    name: classItem.instructorName,
    role: 'Yoga Master',
    bio: 'Dedicated practitioner guiding peaceful alignment and mindfulness.',
    avatar: classItem.instructorAvatar,
    experienceYears: 8,
    rating: 4.9,
    totalStudents: 1200,
  };

  const { user } = useApp();

  const handleBookPress = async () => {
    if (booked) {
      router.push('/(tabs)/bookings');
      return;
    }

    // Check if user has an active membership pass
    if (!user.activeMembership || user.activeMembership.status !== 'Active') {
      Alert.alert(
        'Studio Membership Required',
        `To book "${classItem.title}", an active studio membership is required. Would you like to view membership plans now?`,
        [
          { text: 'Later', style: 'cancel' },
          {
            text: 'View Memberships',
            onPress: () => router.push('/(tabs)/membership'),
          },
        ]
      );
      return;
    }

    const res = await bookClass(classItem.id);
    if (res.success) {
      router.push('/(tabs)/bookings');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Banner Header Image */}
        <View style={styles.imageHeader}>
          <Image source={{ uri: classItem.imageUrl }} style={styles.bannerImage} />
          <View style={styles.bannerOverlay} />

          {/* Floating Back Button */}
          <SafeAreaView style={styles.headerControls} edges={['top']}>
            <Pressable style={styles.iconCircleBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
            </Pressable>
            <View style={styles.categoryTag}>
              <Text style={styles.categoryTagText}>{classItem.category}</Text>
            </View>
          </SafeAreaView>
        </View>

        {/* Details Card Content */}
        <View style={styles.body}>
          <Text style={styles.title}>{classItem.title}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceText}>{classItem.priceDisplay}</Text>
            <View style={styles.levelPill}>
              <Text style={styles.levelText}>{classItem.level}</Text>
            </View>
          </View>

          {/* Grid Metadata Cards */}
          <View style={styles.metaGrid}>
            <View style={styles.metaCard}>
              <Ionicons name="time-outline" size={20} color={Palette.mutedSage} />
              <View>
                <Text style={styles.metaLabel}>Duration</Text>
                <Text style={styles.metaValue}>{classItem.durationMinutes} mins</Text>
              </View>
            </View>

            <View style={styles.metaCard}>
              <Ionicons name="calendar-outline" size={20} color={Palette.mutedSage} />
              <View>
                <Text style={styles.metaLabel}>Time</Text>
                <Text style={styles.metaValue}>{classItem.displayDate}</Text>
              </View>
            </View>

            <View style={styles.metaCard}>
              <Ionicons name="location-outline" size={20} color={Palette.mutedSage} />
              <View>
                <Text style={styles.metaLabel}>Location</Text>
                <Text style={styles.metaValue}>{classItem.location}</Text>
              </View>
            </View>

            <View style={styles.metaCard}>
              <Ionicons name="people-outline" size={20} color={Palette.mutedSage} />
              <View>
                <Text style={styles.metaLabel}>Available</Text>
                <Text style={styles.metaValue}>
                  {classItem.availableSeats} of {classItem.totalSeats} seats
                </Text>
              </View>
            </View>
          </View>

          {/* Description Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About This Session</Text>
            <Text style={styles.descriptionText}>{classItem.description}</Text>
          </View>

          {/* Instructor Bio Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instructor</Text>
            <View style={styles.instructorCard}>
              <Image source={{ uri: instructor.avatar }} style={styles.instructorAvatar} />
              <View style={styles.instructorDetails}>
                <Text style={styles.instructorName}>{instructor.name}</Text>
                <Text style={styles.instructorRole}>{instructor.role}</Text>

                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color={Palette.amberGold} />
                  <Text style={styles.ratingText}>{instructor.rating}</Text>
                  <Text style={styles.studentsText}>
                    • {instructor.experienceYears}+ yrs exp
                  </Text>
                </View>

                <Text style={styles.instructorBio}>{instructor.bio}</Text>
              </View>
            </View>
          </View>

          {/* What to Bring Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What to Bring</Text>
            <View style={styles.checklistRow}>
              <Ionicons name="checkmark-circle" size={16} color={Palette.mutedSage} />
              <Text style={styles.checklistItem}>Personal Yoga Mat & Water Bottle</Text>
            </View>
            <View style={styles.checklistRow}>
              <Ionicons name="checkmark-circle" size={16} color={Palette.mutedSage} />
              <Text style={styles.checklistItem}>Comfortable stretchable apparel</Text>
            </View>
            <View style={styles.checklistRow}>
              <Ionicons name="checkmark-circle" size={16} color={Palette.mutedSage} />
              <Text style={styles.checklistItem}>Arrive 10 minutes prior for check-in pass</Text>
            </View>
          </View>

          {/* Security Guarded Live Google Meet Access Box */}
          <View style={styles.meetGuardBox}>
            <View style={styles.meetGuardHeader}>
              <Ionicons name="videocam" size={20} color={Palette.mutedSage} />
              <Text style={styles.meetGuardTitle}>Live Online Google Meet</Text>
            </View>

            {booked && user.activeMembership?.status === 'Active' ? (
              <View style={styles.meetUnlockedContainer}>
                <Text style={styles.meetUnlockedSub}>
                  Your booking is verified. You can join the live studio stream directly below.
                </Text>
                <Pressable
                  style={styles.joinMeetBtn}
                  onPress={() => Alert.alert('Launching Google Meet', `Joining ${classItem.googleMeetUrl || 'https://meet.google.com/ast-yoga-hatha'}`)}>
                  <Ionicons name="logo-google" size={18} color={Palette.pureWhite} />
                  <Text style={styles.joinMeetText}>Join Live Google Meet Class</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.meetLockedContainer}>
                <Ionicons name="lock-closed" size={16} color={Palette.charcoalMuted} />
                <Text style={styles.meetLockedText}>
                  Google Meet URL is restricted to confirmed members with a valid booking.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <SafeAreaView style={styles.bottomBar} edges={['bottom']}>
        <View style={styles.bottomBarContent}>
          <View>
            <Text style={styles.bottomBarLabel}>Availability</Text>
            <Text style={styles.bottomBarValue}>
              {classItem.availableSeats} seats remaining
            </Text>
          </View>

          <Pressable
            onPress={handleBookPress}
            disabled={classItem.availableSeats <= 0 && !booked}
            style={[
              styles.bookBtn,
              booked && styles.bookedBtn,
              classItem.availableSeats <= 0 && !booked && styles.disabledBtn,
            ]}>
            <Text style={[styles.bookBtnText, booked && styles.bookedBtnText]}>
              {booked
                ? 'View Pass'
                : classItem.availableSeats <= 0
                  ? 'Fully Booked'
                  : 'Book Class'}
            </Text>
            <Ionicons
              name={booked ? 'ticket-outline' : 'checkmark-circle-outline'}
              size={18}
              color={booked ? Palette.mutedSage : Palette.pureWhite}
            />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.warmIvory,
    gap: Spacing.three,
  },
  errorText: {
    fontSize: 18,
    color: Palette.deepCharcoal,
  },
  backBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.full,
  },
  backBtnText: {
    color: Palette.pureWhite,
    fontWeight: '700',
  },
  imageHeader: {
    height: 280,
    width: '100%',
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  headerControls: {
    position: 'absolute',
    top: 0,
    left: Spacing.four,
    right: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows,
  },
  categoryTag: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  categoryTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  body: {
    padding: Spacing.four,
    gap: Spacing.four,
    marginTop: -20,
    backgroundColor: Palette.warmIvory,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: -0.4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
  },
  levelPill: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.deepCharcoal,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metaCard: {
    width: '48%',
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    padding: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    ...Shadows,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  section: {
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  descriptionText: {
    fontSize: 14,
    color: Palette.charcoalMuted,
    lineHeight: 22,
  },
  instructorCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.three,
    ...Shadows,
  },
  instructorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  instructorDetails: {
    flex: 1,
    gap: 2,
  },
  instructorName: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  instructorRole: {
    fontSize: 12,
    color: Palette.earthyTerracotta,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginVertical: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  studentsText: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  instructorBio: {
    fontSize: 12,
    color: Palette.charcoalMuted,
    lineHeight: 17,
    marginTop: 4,
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checklistItem: {
    fontSize: 13,
    color: Palette.deepCharcoal,
  },
  meetGuardBox: {
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    marginTop: Spacing.two,
  },
  meetGuardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  meetGuardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  meetUnlockedContainer: {
    gap: Spacing.two,
  },
  meetUnlockedSub: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  joinMeetBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadows,
  },
  joinMeetText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  meetLockedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.pureWhite,
    padding: Spacing.three,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  meetLockedText: {
    fontSize: 12,
    color: Palette.charcoalMuted,
    flex: 1,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Palette.pureWhite,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  bottomBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  bottomBarLabel: {
    fontSize: 11,
    color: Palette.charcoalMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  bottomBarValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.two + 2,
    borderRadius: BorderRadius.full,
  },
  bookBtnText: {
    fontSize: 14,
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
  disabledBtn: {
    backgroundColor: Palette.charcoalLight,
    opacity: 0.6,
  },
});

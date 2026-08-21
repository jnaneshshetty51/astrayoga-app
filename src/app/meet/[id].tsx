import React from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function PreClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { classes, user, bookings } = useApp();

  const classItem = classes.find((c) => c.id === id);
  const userBooking = bookings.find((b) => b.classId === id);

  if (!classItem) {
    return (
      <SafeAreaView style={styles.errorContainer} edges={['top', 'bottom']}>
        <Ionicons name="alert-circle-outline" size={48} color={Palette.earthyTerracotta} />
        <Text style={styles.errorTitle}>Class Not Found</Text>
        <Text style={styles.errorSub}>The requested live class session is unavailable.</Text>
        <Pressable style={styles.recoveryBtn} onPress={() => router.push('/(tabs)/classes')}>
          <Text style={styles.recoveryBtnText}>Browse Available Classes</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const isMember = user.activeMembership?.status === 'Active';

  const handleLaunchMeet = async () => {
    const meetUrl = classItem.googleMeetUrl || 'https://meet.google.com/ast-yoga-hatha';
    const supported = await Linking.canOpenURL(meetUrl);
    if (supported) {
      await Linking.openURL(meetUrl);
    } else {
      Alert.alert('Opening Web Browser', `Redirecting to ${meetUrl}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
        </Pressable>
        <Text style={styles.headerTitle}>Live Class Lobby</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.content}>
        {/* Live Status Badge */}
        <View style={styles.statusBadgeRow}>
          <View style={styles.liveDot} />
          <Text style={styles.statusBadgeText}>STUDIO LIVE STREAM READY</Text>
        </View>

        {/* Class Banner Image & Info */}
        <View style={styles.card}>
          <Image source={{ uri: classItem.imageUrl }} style={styles.image} />
          
          <View style={styles.cardBody}>
            <Text style={styles.categoryText}>{classItem.classType.toUpperCase()} • {classItem.category}</Text>
            <Text style={styles.title}>{classItem.title}</Text>
            <Text style={styles.timeText}>{classItem.displayDate} ({classItem.time})</Text>

            {/* Instructor Details */}
            <View style={styles.instructorRow}>
              <Image source={{ uri: classItem.instructorAvatar }} style={styles.instructorAvatar} />
              <View>
                <Text style={styles.instructorName}>{classItem.instructorName}</Text>
                <Text style={styles.instructorRole}>Senior Yoga Instructor</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Access Verification Guard */}
        {isMember && userBooking ? (
          <View style={styles.verifiedBox}>
            <View style={styles.verifiedRow}>
              <Ionicons name="shield-checkmark" size={20} color={Palette.mutedSage} />
              <Text style={styles.verifiedText}>Verified Active Member Access Granted</Text>
            </View>

            <Pressable style={styles.joinBtn} onPress={handleLaunchMeet}>
              <Ionicons name="logo-google" size={20} color={Palette.pureWhite} />
              <Text style={styles.joinBtnText}>Join Google Meet Session</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.lockedBox}>
            <Ionicons name="lock-closed" size={24} color={Palette.earthyTerracotta} />
            <Text style={styles.lockedTitle}>Access Restricted</Text>
            <Text style={styles.lockedSub}>
              Google Meet room access is strictly reserved for members with an active studio pass and confirmed class booking.
            </Text>

            <View style={styles.actionRow}>
              {!isMember && (
                <Pressable
                  style={styles.actionBtn}
                  onPress={() => router.push('/(tabs)/membership')}>
                  <Text style={styles.actionBtnText}>View Memberships</Text>
                </Pressable>
              )}
              {!userBooking && (
                <Pressable
                  style={styles.actionBtnPrimary}
                  onPress={() => router.push({ pathname: '/class/[id]', params: { id: classItem.id } })}>
                  <Text style={styles.actionBtnPrimaryText}>Book Session Now</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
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
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  content: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.earthyTerracotta,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  image: {
    width: '100%',
    height: 160,
  },
  cardBody: {
    padding: Spacing.four,
    gap: Spacing.two,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  timeText: {
    fontSize: 13,
    color: Palette.charcoalMuted,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
  },
  instructorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  instructorName: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  instructorRole: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  verifiedBox: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  joinBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.four,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    ...Shadows,
  },
  joinBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  lockedBox: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  lockedTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  lockedSub: {
    fontSize: 12,
    color: Palette.charcoalMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  actionBtn: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  actionBtnPrimary: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
  },
  actionBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.five,
    gap: Spacing.three,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  errorSub: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    textAlign: 'center',
  },
  recoveryBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
  },
  recoveryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

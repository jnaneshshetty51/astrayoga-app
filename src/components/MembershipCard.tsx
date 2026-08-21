import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export const MembershipCard: React.FC = () => {
  const router = useRouter();
  const { user } = useApp();
  const activeMembership = user.activeMembership;

  return (
    <View style={styles.card}>
      {/* Background Decorator Circle */}
      <View style={styles.decorCircle} />

      <View style={styles.topRow}>
        <View style={styles.badgeRow}>
          <Ionicons name="ribbon" size={16} color={Palette.pureWhite} />
          <Text style={styles.badgeText}>ASTRA STUDIO PASS</Text>
        </View>

        <View style={styles.statusChip}>
          <Text style={styles.statusText}>
            {activeMembership ? activeMembership.status.toUpperCase() : 'NO ACTIVE PASS'}
          </Text>
        </View>
      </View>

      <Text style={styles.planName}>
        {activeMembership ? activeMembership.planTitle : 'Group Monthly Pass — ₹1,999/mo'}
      </Text>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Valid Until</Text>
          <Text style={styles.detailValue}>
            {activeMembership ? activeMembership.expiryDate : 'Subscribe Now'}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Studio Streak</Text>
          <Text style={styles.detailValue}>🔥 {user.monthlyStreak} Days</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Access Type</Text>
          <Text style={styles.detailValue}>
            {activeMembership ? activeMembership.type : 'Group'}
          </Text>
        </View>
      </View>

      {!activeMembership && (
        <Pressable
          style={styles.upgradeBtn}
          onPress={() => router.push('/(tabs)/membership')}>
          <Text style={styles.upgradeText}>Get Membership (From ₹1,999/mo)</Text>
          <Ionicons name="arrow-forward" size={14} color={Palette.deepCharcoal} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.sageDark,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows,
  },
  decorCircle: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: 1.2,
  },
  statusChip: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: 0.5,
  },
  planName: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: -0.3,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
  },
  detailItem: {
    gap: 2,
  },
  detailLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  upgradeBtn: {
    backgroundColor: Palette.warmIvory,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  upgradeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
});

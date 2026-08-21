import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { ClassCard } from '@/components/ClassCard';
import { ProductCard } from '@/components/ProductCard';

export default function HomeScreen() {
  const router = useRouter();
  const { user, classes, products, membershipPlans } = useApp();

  const todayClass = classes.find((c) => c.isToday || c.id === 'class-1');
  const upcomingClasses = classes.filter((c) => c.id !== todayClass?.id);
  const featuredProducts = products.slice(0, 4);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Studio Branding & Header Greeting */}
        <View style={styles.headerRow}>
          <View>
            <View style={styles.studioTagRow}>
              <Ionicons name="flower-outline" size={14} color={Palette.mutedSage} />
              <Text style={styles.studioTagText}>ASTRA YOGA STUDIO</Text>
            </View>
            <Text style={styles.greetingName}>Namaste, {user.name} 🙏</Text>
          </View>

          <Pressable onPress={() => router.push('/(tabs)/profile')} style={styles.avatarWrapper}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          </Pressable>
        </View>

        {/* Membership Expiry / Activation Alert Banner */}
        {user.activeMembership ? (
          <View style={styles.membershipCard}>
            <View style={styles.membershipCardTop}>
              <View style={styles.badgeActive}>
                <Ionicons name="checkmark-circle" size={12} color={Palette.pureWhite} />
                <Text style={styles.badgeActiveText}>
                  {user.activeMembership.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.membershipExpiryText}>
                Renews: {user.activeMembership.expiryDate}
              </Text>
            </View>
            <Text style={styles.membershipTitleText}>
              {user.activeMembership.planTitle}
            </Text>
            <Text style={styles.membershipSubText}>
              Unlimited Studio Classes • Live Google Meet Sessions • My Wellness History
            </Text>
          </View>
        ) : (
          <View style={styles.noMembershipBanner}>
            <View style={styles.expiryBannerLeft}>
              <Ionicons name="sparkles-outline" size={20} color={Palette.mutedSage} />
              <View style={{ flex: 1 }}>
                <Text style={styles.noMembershipTitle}>No Active Studio Pass</Text>
                <Text style={styles.noMembershipSub}>
                  Subscribe to a studio membership plan to unlock daily group classes.
                </Text>
              </View>
            </View>
            <Pressable
              style={styles.choosePassBtn}
              onPress={() => router.push('/(tabs)/membership')}>
              <Text style={styles.choosePassBtnText}>Choose Pass</Text>
            </Pressable>
          </View>
        )}

        {/* My Wellness Journey Snapshot Card */}
        <Pressable
          style={styles.wellnessSnapshotCard}
          onPress={() => router.push('/(tabs)/wellness')}>
          <View style={styles.wellnessSnapshotHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="heart" size={18} color={Palette.mutedSage} />
              <Text style={styles.wellnessSnapshotTitle}>Your Wellness Journey</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.mutedSage} />
          </View>

          <View style={styles.wellnessSnapshotGrid}>
            <View style={styles.wItem}>
              <Text style={styles.wLabel}>Weight</Text>
              <Text style={styles.wVal}>72.4 kg</Text>
              <Text style={styles.wSub}>↓ 6.1 kg</Text>
            </View>

            <View style={styles.wItem}>
              <Text style={styles.wLabel}>Flexibility</Text>
              <Text style={styles.wVal}>61 / 100</Text>
              <Text style={styles.wSub}>+19 pts</Text>
            </View>

            <View style={styles.wItem}>
              <Text style={styles.wLabel}>Stress</Text>
              <Text style={styles.wVal}>5 / 10</Text>
              <Text style={styles.wSub}>↓ Reduced</Text>
            </View>
          </View>
        </Pressable>

        {/* Today's Featured Class */}
        {todayClass && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.titleRow}>
                <Ionicons name="sparkles" size={16} color={Palette.earthyTerracotta} />
                <Text style={styles.sectionTitle}>Today's Studio Class</Text>
              </View>
              <Text style={styles.badgeText}>OUR SHALA</Text>
            </View>

            <Pressable
              onPress={() => router.push({ pathname: '/class/[id]', params: { id: todayClass.id } })}
              style={styles.heroCard}>
              <Image source={{ uri: todayClass.imageUrl }} style={styles.heroImage} />
              <View style={styles.heroOverlay} />

              <View style={styles.heroContent}>
                <View style={styles.heroTagRow}>
                  <View style={styles.heroCategoryBadge}>
                    <Text style={styles.heroCategoryText}>
                      {todayClass.classType.toUpperCase()} • {todayClass.category}
                    </Text>
                  </View>
                  <Text style={styles.heroTimeText}>{todayClass.time}</Text>
                </View>

                <Text style={styles.heroTitle}>{todayClass.title}</Text>

                <View style={styles.heroFooter}>
                  <View style={styles.instructorInfo}>
                    <Image
                      source={{ uri: todayClass.instructorAvatar }}
                      style={styles.heroInstructorAvatar}
                    />
                    <Text style={styles.heroInstructorName}>{todayClass.instructorName}</Text>
                  </View>

                  <View style={styles.heroBtn}>
                    <Text style={styles.heroBtnText}>Book Session</Text>
                    <Ionicons name="arrow-forward" size={14} color={Palette.pureWhite} />
                  </View>
                </View>
              </View>
            </Pressable>
          </View>
        )}

        {/* Membership Spotlight Banner */}
        <View style={styles.membershipSpotlightCard}>
          <View style={styles.spotlightHeader}>
            <View style={styles.spotlightTitleGroup}>
              <Ionicons name="ribbon" size={20} color={Palette.amberGold} />
              <Text style={styles.spotlightHeading}>Studio Memberships</Text>
            </View>
            <View style={styles.savingsPill}>
              <Text style={styles.savingsPillText}>SAVE ₹6,989 / YEAR</Text>
            </View>
          </View>

          <Text style={styles.spotlightSub}>
            Unlimited Group Classes at ₹1,999/mo (or ₹16,999/yr) & 1-on-1 Private Sessions at ₹4,999/mo.
          </Text>

          <View style={styles.spotlightPriceGrid}>
            <View style={styles.miniPriceBox}>
              <Text style={styles.miniPriceType}>Group Monthly</Text>
              <Text style={styles.miniPriceVal}>₹1,999 / mo</Text>
            </View>

            <View style={[styles.miniPriceBox, styles.highlightBox]}>
              <Text style={styles.miniPriceType}>Group Annual</Text>
              <Text style={styles.miniPriceVal}>₹16,999 / yr</Text>
            </View>

            <View style={styles.miniPriceBox}>
              <Text style={styles.miniPriceType}>1-on-1 Private</Text>
              <Text style={styles.miniPriceVal}>₹4,999 / mo</Text>
            </View>
          </View>

          <Pressable style={styles.membershipCta} onPress={() => router.push('/(tabs)/membership')}>
            <Text style={styles.membershipCtaText}>View All Memberships & Subscribe</Text>
            <Ionicons name="arrow-forward" size={16} color={Palette.pureWhite} />
          </Pressable>
        </View>

        {/* Upcoming Classes Carousel */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Upcoming Sessions</Text>
            <Pressable onPress={() => router.push('/(tabs)/classes')}>
              <Text style={styles.seeAllText}>View all</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}>
            {upcomingClasses.map((item) => (
              <ClassCard key={item.id} item={item} compact />
            ))}
          </ScrollView>
        </View>

        {/* Studio Shop Highlights */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.titleRow}>
              <Ionicons name="bag-handle-outline" size={18} color={Palette.earthyTerracotta} />
              <Text style={styles.sectionTitle}>Studio Shop</Text>
            </View>
            <Pressable onPress={() => router.push('/(tabs)/shop')}>
              <Text style={styles.seeAllText}>Explore store</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}>
            {featuredProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} horizontal />
            ))}
          </ScrollView>
        </View>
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
    padding: Spacing.four,
    gap: Spacing.four,
    paddingBottom: Spacing.six,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
  },
  studioTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  studioTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 1.2,
  },
  greetingName: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: -0.4,
  },
  avatarWrapper: {
    borderWidth: 2,
    borderColor: Palette.mutedSage,
    borderRadius: 24,
    padding: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  sectionContainer: {
    gap: Spacing.two,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    letterSpacing: -0.3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
    backgroundColor: Palette.terracottaLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    letterSpacing: 0.5,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.mutedSage,
  },
  heroCard: {
    height: 200,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(28, 36, 33, 0.45)',
  },
  heroContent: {
    padding: Spacing.four,
    justifyContent: 'space-between',
    height: '100%',
  },
  heroTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroCategoryBadge: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  heroCategoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.pureWhite,
    letterSpacing: 0.5,
  },
  heroTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.pureWhite,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: -0.3,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  instructorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroInstructorAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.pureWhite,
  },
  heroInstructorName: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.pureWhite,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.earthyTerracotta,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  heroBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  membershipSpotlightCard: {
    backgroundColor: Palette.sageDark,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    ...Shadows,
  },
  spotlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  spotlightTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  spotlightHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  savingsPill: {
    backgroundColor: Palette.earthyTerracotta,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  savingsPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  spotlightSub: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 18,
  },
  spotlightPriceGrid: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  miniPriceBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md,
    padding: Spacing.two,
    alignItems: 'center',
  },
  highlightBox: {
    backgroundColor: Palette.mutedSage,
    borderWidth: 1,
    borderColor: Palette.amberGold,
  },
  miniPriceType: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
  },
  miniPriceVal: {
    fontSize: 12,
    fontWeight: '800',
    color: Palette.pureWhite,
    marginTop: 2,
  },
  membershipCta: {
    backgroundColor: Palette.pureWhite,
    paddingVertical: Spacing.two + 4,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  membershipCtaText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  horizontalScroll: {
    paddingRight: Spacing.two,
  },
  expiryBanner: {
    backgroundColor: Palette.terracottaLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Palette.earthyTerracotta,
  },
  expiryBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flex: 1,
  },
  expiryBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
  },
  expiryBannerSub: {
    fontSize: 11,
    color: Palette.deepCharcoal,
  },
  renewBtn: {
    backgroundColor: Palette.earthyTerracotta,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  renewBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  membershipCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: 6,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  membershipCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeActiveText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  membershipExpiryText: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  membershipTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  membershipSubText: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  wellnessSnapshotCard: {
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  wellnessSnapshotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wellnessSnapshotTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  wellnessSnapshotGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  wItem: {
    alignItems: 'center',
    gap: 2,
  },
  wLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
  },
  wVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  wSub: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  noMembershipBanner: {
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  noMembershipTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  noMembershipSub: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  choosePassBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  choosePassBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

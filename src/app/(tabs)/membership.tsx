import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { MembershipPlan } from '@/types';
import { RazorpayModal } from '@/components/RazorpayModal';

export default function MembershipScreen() {
  const { user, membershipPlans, purchaseMembership } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [showRzpModal, setShowRzpModal] = useState(false);

  const activePlanId = user.activeMembership?.planId;

  const handleSubscribePress = (plan: MembershipPlan) => {
    setSelectedPlan(plan);
    setShowRzpModal(true);
  };

  const handleRzpSuccess = async (paymentId: string) => {
    if (!selectedPlan) return;
    setShowRzpModal(false);
    await purchaseMembership(selectedPlan.id);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Screen Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Studio Memberships</Text>
          <Text style={styles.subtitle}>
            Unlimited practice, personal 1-on-1 coaching, & exclusive studio perks.
          </Text>
        </View>

        {/* Current Active Plan Card if exists */}
        {user.activeMembership && (
          <View style={styles.activeCard}>
            <View style={styles.activeHeader}>
              <View style={styles.activeBadge}>
                <Ionicons name="checkmark-circle" size={14} color={Palette.pureWhite} />
                <Text style={styles.activeBadgeText}>ACTIVE MEMBERSHIP</Text>
              </View>
              <Text style={styles.expiryText}>Expires: {user.activeMembership.expiryDate}</Text>
            </View>

            <Text style={styles.activeTitle}>{user.activeMembership.planTitle}</Text>

            <View style={styles.activeFooter}>
              <Text style={styles.activePaidText}>
                Paid: ₹{user.activeMembership.amountPaid.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.activeRzpRef}>
                Ref: {user.activeMembership.razorpayPaymentId}
              </Text>
            </View>
          </View>
        )}

        {/* Plans Grid */}
        <View style={styles.plansSection}>
          <Text style={styles.sectionHeading}>Choose Your Shala Plan</Text>

          {membershipPlans.map((plan) => {
            const isActive = activePlanId === plan.id;
            return (
              <View
                key={plan.id}
                style={[
                  styles.planCard,
                  plan.popular && styles.popularPlanCard,
                  isActive && styles.activeBorder,
                ]}>
                {plan.popular && (
                  <View style={styles.popularRibbon}>
                    <Text style={styles.popularRibbonText}>MOST POPULAR • BEST VALUE</Text>
                  </View>
                )}

                {/* Plan Header */}
                <View style={styles.planHeader}>
                  <View style={styles.planTitleGroup}>
                    <Text style={styles.planTitle}>{plan.title}</Text>
                    <Text style={styles.planTypeTag}>{plan.type} Studio Access</Text>
                  </View>

                  <View style={styles.priceGroup}>
                    <Text style={styles.priceValue}>₹{plan.price.toLocaleString('en-IN')}</Text>
                    <Text style={styles.billingCycle}>/ {plan.billingCycle.toLowerCase()}</Text>
                  </View>
                </View>

                {/* Annual Savings Banner */}
                {plan.savingsBadge && (
                  <View style={styles.savingsBanner}>
                    <Ionicons name="sparkles" size={14} color={Palette.amberGold} />
                    <Text style={styles.savingsText}>{plan.savingsBadge}</Text>
                  </View>
                )}

                <Text style={styles.planDescription}>{plan.description}</Text>

                {/* Features List */}
                <View style={styles.featuresList}>
                  {plan.features.map((feat, idx) => (
                    <View key={idx} style={styles.featureRow}>
                      <Ionicons name="checkmark-circle" size={16} color={Palette.mutedSage} />
                      <Text style={styles.featureText}>{feat}</Text>
                    </View>
                  ))}
                </View>

                {/* Subscription Action */}
                <Pressable
                  style={[
                    styles.subscribeBtn,
                    plan.popular ? styles.popularSubBtn : styles.standardSubBtn,
                    isActive && styles.activeSubBtn,
                  ]}
                  onPress={() => handleSubscribePress(plan)}
                  disabled={isActive}>
                  {isActive ? (
                    <>
                      <Ionicons name="checkmark-done" size={18} color={Palette.mutedSage} />
                      <Text style={styles.activeBtnText}>Current Active Plan</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="card-outline" size={18} color={Palette.pureWhite} />
                      <Text style={styles.subscribeBtnText}>
                        Subscribe for ₹{plan.price.toLocaleString('en-IN')} via Razorpay
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Razorpay Gateway Modal */}
      {selectedPlan && (
        <RazorpayModal
          visible={showRzpModal}
          amount={selectedPlan.price}
          title={selectedPlan.title}
          subtitle={`Billing: ${selectedPlan.billingCycle} • Astra Yoga Studio Shala`}
          onClose={() => setShowRzpModal(false)}
          onSuccess={handleRzpSuccess}
        />
      )}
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
  header: {
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    lineHeight: 18,
  },
  activeCard: {
    backgroundColor: Palette.sageDark,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.two,
    ...Shadows,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: 0.5,
  },
  expiryText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  activeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  activeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
  },
  activePaidText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.amberGold,
  },
  activeRzpRef: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  plansSection: {
    gap: Spacing.three,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  planCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: Spacing.three,
    position: 'relative',
    ...Shadows,
  },
  popularPlanCard: {
    borderColor: Palette.amberGold,
    borderWidth: 2,
    backgroundColor: Palette.pureWhite,
  },
  activeBorder: {
    borderColor: Palette.mutedSage,
  },
  popularRibbon: {
    backgroundColor: Palette.amberGold,
    paddingHorizontal: Spacing.three,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  popularRibbonText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: 0.5,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planTitleGroup: {
    flex: 1,
    gap: 2,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  planTypeTag: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  priceGroup: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
  },
  billingCycle: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.goldLight,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Palette.amberGold,
  },
  savingsText: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.amberGold,
    letterSpacing: 0.3,
  },
  planDescription: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    lineHeight: 18,
  },
  featuresList: {
    gap: Spacing.two,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  featureText: {
    fontSize: 13,
    color: Palette.deepCharcoal,
    fontWeight: '500',
  },
  subscribeBtn: {
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.one,
  },
  popularSubBtn: {
    backgroundColor: '#0C2340',
  },
  standardSubBtn: {
    backgroundColor: Palette.mutedSage,
  },
  activeSubBtn: {
    backgroundColor: Palette.sageLight,
    borderWidth: 1,
    borderColor: Palette.mutedSage,
  },
  subscribeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  activeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
});

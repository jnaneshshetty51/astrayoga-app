import React, { useState } from 'react';
import {
  Alert,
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
import { PersonalInformationModal } from '@/components/PersonalInformationModal';
import { SecurityModal } from '@/components/SecurityModal';
import { AddressesModal } from '@/components/AddressesModal';
import { PaymentHistoryModal } from '@/components/PaymentHistoryModal';
import { NotificationSettingsModal } from '@/components/NotificationSettingsModal';
import { HelpSupportModal } from '@/components/HelpSupportModal';
import { PrivacyTermsModal } from '@/components/PrivacyTermsModal';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    user,
    orders,
    logout,
    setShowAuthModal,
    isAdminMode,
    setIsAdminMode,
  } = useApp();

  // Modals state
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [showAddresses, setShowAddresses] = useState(false);
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelpSupport, setShowHelpSupport] = useState(false);
  const [showPrivacyTerms, setShowPrivacyTerms] = useState(false);
  const [privacyInitialTab, setPrivacyInitialTab] = useState<'PRIVACY' | 'TERMS' | 'DELETE_ACCOUNT'>('PRIVACY');

  const handleLogoutPress = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to sign out of your studio pass?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  const openDeleteAccountModal = () => {
    setPrivacyInitialTab('DELETE_ACCOUNT');
    setShowPrivacyTerms(true);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Card / Header */}
        <View style={styles.profileHeaderCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarWrapper}>
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
              <Pressable style={styles.editAvatarBtn} onPress={() => setShowPersonalInfo(true)}>
                <Ionicons name="pencil" size={12} color={Palette.pureWhite} />
              </Pressable>
            </View>

            <View style={styles.identityDetails}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <View style={styles.phoneRow}>
                <Ionicons name="call-outline" size={12} color={Palette.charcoalLight} />
                <Text style={styles.userPhone}>{user.phone || '+91 98456 47939'}</Text>
              </View>
            </View>
          </View>

          {/* Membership Spotlight Pill */}
          <View style={styles.membershipPillCard}>
            <View style={styles.pillLeft}>
              <Ionicons name="ribbon" size={20} color={Palette.mutedSage} />
              <View>
                <Text style={styles.membershipLabel}>STUDIO MEMBERSHIP</Text>
                <Text style={styles.membershipTitle}>
                  {user.activeMembership?.planTitle || 'No Active Plan'}
                </Text>
              </View>
            </View>
            <Pressable style={styles.membershipActionBtn} onPress={() => router.push('/(tabs)/membership')}>
              <Text style={styles.membershipActionText}>
                {user.activeMembership ? 'Manage Pass' : 'Choose Plan'}
              </Text>
            </Pressable>
          </View>

          {/* Quick Sign In / Guest Bar */}
          {!user.isOnboarded && (
            <Pressable style={styles.authGateBanner} onPress={() => setShowAuthModal(true)}>
              <Ionicons name="log-in-outline" size={18} color={Palette.pureWhite} />
              <Text style={styles.authGateText}>Sign In / Create Pass Account</Text>
            </Pressable>
          )}
        </View>

        {/* SECTION 1: MY ACCOUNT */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>MY ACCOUNT</Text>
          <View style={styles.menuCard}>
            <Pressable style={styles.menuItem} onPress={() => setShowPersonalInfo(true)}>
              <View style={styles.menuIconBox}>
                <Ionicons name="person-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Personal Information</Text>
                <Text style={styles.menuSub}>Name, phone, email, DOB, & experience level</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={() => setShowSecurity(true)}>
              <View style={styles.menuIconBox}>
                <Ionicons name="shield-checkmark-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Password & Security</Text>
                <Text style={styles.menuSub}>Change password & view active sessions</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>
          </View>
        </View>

        {/* SECTION 2: MY ACTIVITY */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>MY ACTIVITY</Text>
          <View style={styles.menuCard}>
            <Pressable style={styles.menuItem} onPress={() => router.push('/(tabs)/bookings')}>
              <View style={styles.menuIconBox}>
                <Ionicons name="calendar-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>My Bookings & QR Pass</Text>
                <Text style={styles.menuSub}>View class schedule, digital pass, & cancellations</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={() => router.push('/(tabs)/membership')}>
              <View style={styles.menuIconBox}>
                <Ionicons name="card-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>My Membership Pass</Text>
                <Text style={styles.menuSub}>Plan status, renewal dates, & benefits</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={() => router.push('/(tabs)/shop')}>
              <View style={styles.menuIconBox}>
                <Ionicons name="bag-handle-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>My Shop Orders ({orders.length})</Text>
                <Text style={styles.menuSub}>Product order history & delivery tracking</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={() => setShowPaymentHistory(true)}>
              <View style={styles.menuIconBox}>
                <Ionicons name="receipt-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Payment History</Text>
                <Text style={styles.menuSub}>Razorpay transactions & membership receipts</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>
          </View>
        </View>

        {/* SECTION 3: PREFERENCES */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>PREFERENCES</Text>
          <View style={styles.menuCard}>
            <Pressable style={styles.menuItem} onPress={() => setShowNotifications(true)}>
              <View style={styles.menuIconBox}>
                <Ionicons name="notifications-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Notification Preferences</Text>
                <Text style={styles.menuSub}>Class reminders, booking alerts, & promotions</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={() => setShowAddresses(true)}>
              <View style={styles.menuIconBox}>
                <Ionicons name="location-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Saved Shipping Addresses</Text>
                <Text style={styles.menuSub}>Manage home, studio, & work delivery addresses</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>
          </View>
        </View>

        {/* SECTION 4: SUPPORT & LEGAL */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>SUPPORT & LEGAL</Text>
          <View style={styles.menuCard}>
            <Pressable style={styles.menuItem} onPress={() => setShowHelpSupport(true)}>
              <View style={styles.menuIconBox}>
                <Ionicons name="help-buoy-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Help & Studio Support</Text>
                <Text style={styles.menuSub}>FAQs, Call studio (9845647939), & WhatsApp</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setPrivacyInitialTab('PRIVACY');
                setShowPrivacyTerms(true);
              }}>
              <View style={styles.menuIconBox}>
                <Ionicons name="document-text-outline" size={18} color={Palette.mutedSage} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Privacy Policy & Terms</Text>
                <Text style={styles.menuSub}>Studio compliance & data usage policies</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>
          </View>
        </View>

        {/* SECTION 5: ACCOUNT & MANAGEMENT */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>ACCOUNT</Text>
          <View style={styles.menuCard}>
            {/* Admin Portal Toggle */}
            <Pressable style={styles.menuItem} onPress={() => setIsAdminMode(!isAdminMode)}>
              <View style={[styles.menuIconBox, isAdminMode && styles.activeAdminIcon]}>
                <Ionicons
                  name="key-outline"
                  size={18}
                  color={isAdminMode ? Palette.pureWhite : Palette.mutedSage}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>Studio Manager Portal</Text>
                <Text style={styles.menuSub}>
                  {isAdminMode ? 'Admin Mode ACTIVE' : 'Switch to Owner Dashboard'}
                </Text>
              </View>
              <Ionicons
                name={isAdminMode ? 'checkmark-circle' : 'chevron-forward'}
                size={18}
                color={isAdminMode ? Palette.mutedSage : Palette.charcoalLight}
              />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={handleLogoutPress}>
              <View style={styles.menuIconBox}>
                <Ionicons name="log-out-outline" size={18} color={Palette.earthyTerracotta} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={[styles.menuTitle, { color: Palette.earthyTerracotta }]}>
                  Log Out
                </Text>
                <Text style={styles.menuSub}>Sign out of current shala session</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={openDeleteAccountModal}>
              <View style={styles.menuIconBox}>
                <Ionicons name="trash-outline" size={18} color={Palette.earthyTerracotta} />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={[styles.menuTitle, { color: Palette.earthyTerracotta }]}>
                  Delete Account
                </Text>
                <Text style={styles.menuSub}>Anonymize profile & clear local data</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Palette.charcoalLight} />
            </Pressable>
          </View>
        </View>

        <Text style={styles.footerVersion}>AstraYoga Studio App v2.4.0 (Play Store Ready)</Text>
      </ScrollView>

      {/* Account Control Center Modals */}
      <PersonalInformationModal visible={showPersonalInfo} onClose={() => setShowPersonalInfo(false)} />
      <SecurityModal visible={showSecurity} onClose={() => setShowSecurity(false)} />
      <AddressesModal visible={showAddresses} onClose={() => setShowAddresses(false)} />
      <PaymentHistoryModal visible={showPaymentHistory} onClose={() => setShowPaymentHistory(false)} />
      <NotificationSettingsModal visible={showNotifications} onClose={() => setShowNotifications(false)} />
      <HelpSupportModal visible={showHelpSupport} onClose={() => setShowHelpSupport(false)} />
      <PrivacyTermsModal
        visible={showPrivacyTerms}
        onClose={() => setShowPrivacyTerms(false)}
        initialTab={privacyInitialTab}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  container: {
    padding: Spacing.four,
    gap: Spacing.four,
    paddingBottom: Spacing.five,
  },
  profileHeaderCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: Palette.mutedSage,
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Palette.mutedSage,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityDetails: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  userEmail: {
    fontSize: 13,
    color: Palette.charcoalMuted,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  userPhone: {
    fontSize: 12,
    color: Palette.charcoalLight,
  },
  membershipPillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  pillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  membershipLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 0.5,
  },
  membershipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  membershipActionBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  membershipActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  authGateBanner: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.two + 2,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  authGateText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  section: {
    gap: 6,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 1.2,
    marginLeft: 4,
  },
  menuCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    overflow: 'hidden',
    ...Shadows,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  menuIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.softBeige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeAdminIcon: {
    backgroundColor: Palette.mutedSage,
  },
  menuTextGroup: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  menuSub: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.borderSand,
    marginHorizontal: Spacing.four,
  },
  footerVersion: {
    textAlign: 'center',
    fontSize: 11,
    color: Palette.charcoalLight,
    marginTop: Spacing.two,
  },
});

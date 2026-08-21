import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

interface PrivacyTermsModalProps {
  visible: boolean;
  onClose: () => void;
  initialTab?: 'PRIVACY' | 'TERMS' | 'DELETE_ACCOUNT';
}

export const PrivacyTermsModal: React.FC<PrivacyTermsModalProps> = ({
  visible,
  onClose,
  initialTab = 'PRIVACY',
}) => {
  const router = useRouter();
  const { deleteAccount, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'PRIVACY' | 'TERMS' | 'DELETE_ACCOUNT'>(initialTab);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeleteAccountConfirm = async () => {
    if (deleteConfirmationText.trim().toUpperCase() !== 'DELETE MY ACCOUNT') {
      showToast('Type "DELETE MY ACCOUNT" exactly to confirm.');
      return;
    }

    setLoading(true);
    await deleteAccount();
    setLoading(false);
    onClose();
    router.replace('/(auth)/welcome');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="shield-checkmark-outline" size={24} color={Palette.mutedSage} />
              <Text style={styles.title}>Privacy, Terms & Legal</Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {/* Sub Navigation */}
          <View style={styles.tabBar}>
            <Pressable
              style={[styles.tabBtn, activeTab === 'PRIVACY' && styles.activeTabBtn]}
              onPress={() => setActiveTab('PRIVACY')}>
              <Text style={[styles.tabText, activeTab === 'PRIVACY' && styles.activeTabText]}>
                Privacy
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tabBtn, activeTab === 'TERMS' && styles.activeTabBtn]}
              onPress={() => setActiveTab('TERMS')}>
              <Text style={[styles.tabText, activeTab === 'TERMS' && styles.activeTabText]}>
                Terms
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tabBtn, activeTab === 'DELETE_ACCOUNT' && styles.deleteTabBtn]}
              onPress={() => setActiveTab('DELETE_ACCOUNT')}>
              <Text style={[styles.tabText, activeTab === 'DELETE_ACCOUNT' && styles.deleteTabText]}>
                Delete Account
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {activeTab === 'PRIVACY' && (
              <View style={styles.docBox}>
                <Text style={styles.docHeading}>AstraYoga Studio Privacy Policy</Text>
                <Text style={styles.docPara}>
                  1. <Text style={styles.bold}>Data We Collect:</Text> We collect your name, phone number, email address, attendance check-ins, and delivery addresses to provide class bookings and physical equipment shipments.
                </Text>
                <Text style={styles.docPara}>
                  2. <Text style={styles.bold}>How We Use Data:</Text> Your personal information is utilized strictly to verify class memberships, schedule instructor availability, and process Razorpay transactions securely.
                </Text>
                <Text style={styles.docPara}>
                  3. <Text style={styles.bold}>Payment Security:</Text> We do not store raw credit card numbers or UPI PINs. All financial payments are encrypted via Razorpay PCI-DSS compliant checkout gateways.
                </Text>
                <Text style={styles.docPara}>
                  4. <Text style={styles.bold}>Account Anonymization:</Text> If you request account deletion, active tokens are invalidated immediately. Completed transaction records are anonymized to comply with accounting standards.
                </Text>
              </View>
            )}

            {activeTab === 'TERMS' && (
              <View style={styles.docBox}>
                <Text style={styles.docHeading}>Terms & Conditions of Practice</Text>
                <Text style={styles.docPara}>
                  1. <Text style={styles.bold}>Studio Membership:</Text> Monthly and Annual membership passes grant non-transferable access to scheduled yoga, breathwork, and meditation sessions at Astra Yoga Studio.
                </Text>
                <Text style={styles.docPara}>
                  2. <Text style={styles.bold}>Class Cancellation:</Text> Reserved class seats may be cancelled up to 2 hours before start time. Late cancellations or no-shows are non-refundable.
                </Text>
                <Text style={styles.docPara}>
                  3. <Text style={styles.bold}>Shop Purchases:</Text> Equipment and apparel items purchased via the studio store can be returned or exchanged within 7 days in original condition.
                </Text>
              </View>
            )}

            {activeTab === 'DELETE_ACCOUNT' && (
              <View style={styles.deleteBox}>
                <View style={styles.warningBanner}>
                  <Ionicons name="warning-outline" size={24} color={Palette.earthyTerracotta} />
                  <Text style={styles.warningTitle}>Account Deletion Warning</Text>
                </View>

                <Text style={styles.deleteDesc}>
                  Deleting your account will permanently clear your studio profile pass, saved addresses, and active push notification tokens.
                </Text>
                <Text style={styles.legalNotice}>
                  Note: Past order invoices and membership transaction history are retained in anonymized format for legal and tax accounting requirements.
                </Text>

                <View style={styles.confirmInputGroup}>
                  <Text style={styles.confirmLabel}>
                    Type <Text style={styles.bold}>DELETE MY ACCOUNT</Text> to confirm:
                  </Text>
                  <TextInput
                    style={styles.confirmInput}
                    placeholder="DELETE MY ACCOUNT"
                    placeholderTextColor={Palette.charcoalLight}
                    value={deleteConfirmationText}
                    onChangeText={setDeleteConfirmationText}
                    autoCapitalize="characters"
                  />
                </View>

                <Pressable
                  style={[styles.deleteBtn, loading && styles.disabledBtn]}
                  onPress={handleDeleteAccountConfirm}
                  disabled={loading}>
                  {loading ? (
                    <ActivityIndicator color={Palette.pureWhite} />
                  ) : (
                    <>
                      <Ionicons name="trash-bin-outline" size={18} color={Palette.pureWhite} />
                      <Text style={styles.deleteBtnText}>Permanently Delete My Account</Text>
                    </>
                  )}
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Palette.warmIvory,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.four,
    maxHeight: '85%',
    gap: Spacing.three,
    ...Shadows,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.full,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  activeTabBtn: {
    backgroundColor: Palette.pureWhite,
    ...Shadows,
  },
  deleteTabBtn: {
    backgroundColor: Palette.terracottaLight,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.charcoalMuted,
  },
  activeTabText: {
    color: Palette.deepCharcoal,
  },
  deleteTabText: {
    color: Palette.earthyTerracotta,
  },
  scrollContent: {
    paddingBottom: Spacing.four,
  },
  docBox: {
    gap: Spacing.three,
    backgroundColor: Palette.pureWhite,
    padding: Spacing.four,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  docHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  docPara: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    lineHeight: 19,
  },
  bold: {
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  deleteBox: {
    gap: Spacing.three,
    backgroundColor: Palette.pureWhite,
    padding: Spacing.four,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.earthyTerracotta,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
  },
  deleteDesc: {
    fontSize: 13,
    color: Palette.deepCharcoal,
    lineHeight: 18,
  },
  legalNotice: {
    fontSize: 11,
    color: Palette.charcoalMuted,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  confirmInputGroup: {
    gap: 6,
    marginTop: 4,
  },
  confirmLabel: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  confirmInput: {
    backgroundColor: Palette.warmIvory,
    borderWidth: 1,
    borderColor: Palette.earthyTerracotta,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 14,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
  },
  deleteBtn: {
    backgroundColor: Palette.earthyTerracotta,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.two,
    ...Shadows,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  deleteBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

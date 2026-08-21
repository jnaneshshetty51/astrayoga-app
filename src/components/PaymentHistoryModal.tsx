import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

interface PaymentHistoryModalProps {
  visible: boolean;
  onClose: () => void;
}

export const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({ visible, onClose }) => {
  const { paymentHistory, showToast } = useApp();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="card-outline" size={24} color={Palette.mutedSage} />
              <Text style={styles.title}>Payment History</Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.listScroll} showsVerticalScrollIndicator={false}>
            {paymentHistory.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="receipt-outline" size={36} color={Palette.charcoalLight} />
                <Text style={styles.emptyText}>No payment transactions recorded yet.</Text>
              </View>
            ) : (
              paymentHistory.map((item) => (
                <View key={item.id} style={styles.paymentCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.categoryBadge}>
                      <Ionicons
                        name={item.category === 'Membership' ? 'ribbon-outline' : 'bag-check-outline'}
                        size={14}
                        color={Palette.mutedSage}
                      />
                      <Text style={styles.categoryBadgeText}>{item.category}</Text>
                    </View>

                    <View style={styles.statusBadge}>
                      <Text style={styles.statusBadgeText}>✓ {item.status}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardTitle}>{item.title}</Text>

                  <View style={styles.detailsRow}>
                    <View style={styles.detailCol}>
                      <Text style={styles.detailLabel}>Date</Text>
                      <Text style={styles.detailVal}>{item.date}</Text>
                    </View>

                    <View style={styles.detailCol}>
                      <Text style={styles.detailLabel}>Payment ID</Text>
                      <Pressable onPress={() => showToast(`Copied Payment ID: ${item.razorpayPaymentId}`)}>
                        <Text style={styles.detailValLink}>{item.razorpayPaymentId}</Text>
                      </Pressable>
                    </View>

                    <View style={[styles.detailCol, { alignItems: 'flex-end' }]}>
                      <Text style={styles.detailLabel}>Amount Paid</Text>
                      <Text style={styles.amountVal}>₹{item.amount.toLocaleString()}</Text>
                    </View>
                  </View>
                </View>
              ))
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
  listScroll: {
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  emptyBox: {
    padding: Spacing.five,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    color: Palette.charcoalMuted,
  },
  paymentCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: 8,
    ...Shadows,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.softBeige,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  statusBadge: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#137333',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
  },
  detailCol: {
    gap: 2,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.charcoalLight,
    textTransform: 'uppercase',
  },
  detailVal: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.deepCharcoal,
  },
  detailValLink: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  amountVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
});

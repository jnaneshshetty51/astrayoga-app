import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';

interface RazorpayModalProps {
  visible: boolean;
  amount: number; // in ₹
  title: string;
  subtitle: string;
  onClose: () => void;
  onSuccess: (paymentId: string) => void;
}

export const RazorpayModal: React.FC<RazorpayModalProps> = ({
  visible,
  amount,
  title,
  subtitle,
  onClose,
  onSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('user@okaxis');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayNow = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const rzpId = `pay_RZP_LIVE_${Math.floor(100000 + Math.random() * 900000)}`;
      onSuccess(rzpId);
    }, 1600);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.rzpBrandRow}>
              <View style={styles.rzpIconContainer}>
                <Ionicons name="card" size={20} color={Palette.pureWhite} />
              </View>
              <View>
                <Text style={styles.rzpTitle}>Razorpay Payments</Text>
                <Text style={styles.rzpSecure}>256-bit Secure Studio Checkout</Text>
              </View>
            </View>

            <Pressable onPress={onClose} disabled={isProcessing}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {/* Amount Box */}
          <View style={styles.amountBox}>
            <View>
              <Text style={styles.itemTitle}>{title}</Text>
              <Text style={styles.itemSubtitle}>{subtitle}</Text>
            </View>

            <View style={styles.amountRight}>
              <Text style={styles.amountLabel}>Total Payable</Text>
              <Text style={styles.amountValue}>₹{amount.toLocaleString('en-IN')}</Text>
            </View>
          </View>

          {/* Payment Methods */}
          <Text style={styles.sectionLabel}>Select Payment Method</Text>
          <View style={styles.methodGroup}>
            <Pressable
              style={[styles.methodItem, selectedMethod === 'upi' && styles.selectedMethod]}
              onPress={() => setSelectedMethod('upi')}>
              <Ionicons name="qr-code-outline" size={20} color={Palette.mutedSage} />
              <View style={styles.methodTextGroup}>
                <Text style={styles.methodTitle}>UPI / QR Code</Text>
                <Text style={styles.methodSub}>Google Pay, PhonePe, Paytm, BHIM</Text>
              </View>
              <View style={[styles.radio, selectedMethod === 'upi' && styles.radioActive]} />
            </Pressable>

            <Pressable
              style={[styles.methodItem, selectedMethod === 'card' && styles.selectedMethod]}
              onPress={() => setSelectedMethod('card')}>
              <Ionicons name="card-outline" size={20} color={Palette.mutedSage} />
              <View style={styles.methodTextGroup}>
                <Text style={styles.methodTitle}>Credit / Debit Card</Text>
                <Text style={styles.methodSub}>Visa, Mastercard, RuPay, Amex</Text>
              </View>
              <View style={[styles.radio, selectedMethod === 'card' && styles.radioActive]} />
            </Pressable>

            <Pressable
              style={[styles.methodItem, selectedMethod === 'netbanking' && styles.selectedMethod]}
              onPress={() => setSelectedMethod('netbanking')}>
              <Ionicons name="business-outline" size={20} color={Palette.mutedSage} />
              <View style={styles.methodTextGroup}>
                <Text style={styles.methodTitle}>NetBanking</Text>
                <Text style={styles.methodSub}>HDFC, ICICI, SBI, Axis & all banks</Text>
              </View>
              <View style={[styles.radio, selectedMethod === 'netbanking' && styles.radioActive]} />
            </Pressable>
          </View>

          {/* Input details based on selected method */}
          {selectedMethod === 'upi' && (
            <View style={styles.inputBox}>
              <Text style={styles.inputLabel}>Enter UPI ID</Text>
              <TextInput
                style={styles.input}
                value={upiId}
                onChangeText={setUpiId}
                placeholder="yourname@upi"
                autoCapitalize="none"
              />
            </View>
          )}

          {/* Submit Action Button */}
          <Pressable
            style={[styles.payBtn, isProcessing && styles.payBtnDisabled]}
            onPress={handlePayNow}
            disabled={isProcessing}>
            {isProcessing ? (
              <ActivityIndicator color={Palette.pureWhite} />
            ) : (
              <>
                <Ionicons name="lock-closed" size={16} color={Palette.pureWhite} />
                <Text style={styles.payBtnText}>
                  Pay ₹{amount.toLocaleString('en-IN')} via Razorpay
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Palette.warmIvory,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    ...Shadows,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rzpBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  rzpIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#0C2340',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rzpTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  rzpSecure: {
    fontSize: 11,
    color: Palette.mutedSage,
    fontWeight: '600',
  },
  amountBox: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  itemSubtitle: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  amountRight: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
  },
  amountValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  methodGroup: {
    gap: Spacing.two,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  selectedMethod: {
    borderColor: Palette.mutedSage,
    backgroundColor: Palette.sageLight,
  },
  methodTextGroup: {
    flex: 1,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  methodSub: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Palette.borderSand,
  },
  radioActive: {
    borderColor: Palette.mutedSage,
    backgroundColor: Palette.mutedSage,
  },
  inputBox: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  input: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    fontSize: 14,
    color: Palette.deepCharcoal,
  },
  payBtn: {
    backgroundColor: '#0C2340',
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.one,
  },
  payBtnDisabled: {
    opacity: 0.7,
  },
  payBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

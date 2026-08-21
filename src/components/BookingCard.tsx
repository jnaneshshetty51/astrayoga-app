import React, { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { Booking } from '@/types';
import { useApp } from '@/context/AppContext';

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking }) => {
  const router = useRouter();
  const { cancelBooking } = useApp();
  const [showQR, setShowQR] = useState(false);
  const { classDetails, status, qrCode } = booking;

  const isUpcoming = status === 'upcoming';
  const isCancelled = status === 'cancelled';

  const handleCancel = () => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for "${classDetails.title}"?`,
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => cancelBooking(booking.id),
        },
      ]
    );
  };

  return (
    <View style={[styles.card, isCancelled && styles.cancelledCard]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{classDetails.category}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            isUpcoming
              ? styles.upcomingBadge
              : isCancelled
                ? styles.cancelledBadge
                : styles.completedBadge,
          ]}>
          <Ionicons
            name={
              isUpcoming ? 'checkmark-circle-outline' : isCancelled ? 'close-circle' : 'ribbon-outline'
            }
            size={12}
            color={
              isUpcoming
                ? Palette.mutedSage
                : isCancelled
                  ? Palette.earthyTerracotta
                  : Palette.deepCharcoal
            }
          />
          <Text
            style={[
              styles.statusText,
              isUpcoming
                ? { color: Palette.mutedSage }
                : isCancelled
                  ? { color: Palette.earthyTerracotta }
                  : { color: Palette.deepCharcoal },
            ]}>
            {status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Main Info */}
      <Text style={styles.title}>{classDetails.title}</Text>

      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={14} color={Palette.mutedSage} />
        <Text style={styles.infoText}>{classDetails.displayDate}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={14} color={Palette.mutedSage} />
        <Text style={styles.infoText}>{classDetails.location}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="person-outline" size={14} color={Palette.mutedSage} />
        <Text style={styles.infoText}>Instructor: {classDetails.instructorName}</Text>
      </View>

      {/* Footer actions */}
      {isUpcoming && (
        <View style={styles.footer}>
          <Pressable
            style={styles.meetBtn}
            onPress={() => router.push({ pathname: '/meet/[id]', params: { id: classDetails.id } })}>
            <Ionicons name="logo-google" size={14} color={Palette.pureWhite} />
            <Text style={styles.meetBtnText}>Join Live Meet</Text>
          </Pressable>

          <Pressable style={styles.qrBtn} onPress={() => setShowQR(true)}>
            <Ionicons name="qr-code-outline" size={16} color={Palette.deepCharcoal} />
            <Text style={styles.qrBtnText}>Pass</Text>
          </Pressable>

          <Pressable style={styles.cancelBtn} onPress={handleCancel}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </Pressable>
        </View>
      )}

      {/* QR Code Pass Modal */}
      <Modal visible={showQR} transparent animationType="fade" onRequestClose={() => setShowQR(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Class Entry Pass</Text>
              <Pressable onPress={() => setShowQR(false)}>
                <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
              </Pressable>
            </View>

            <Text style={styles.modalSubtitle}>{classDetails.title}</Text>
            <Text style={styles.modalDate}>{classDetails.displayDate}</Text>

            {/* Visual QR Code Display */}
            <View style={styles.qrContainer}>
              <Ionicons name="qr-code-sharp" size={140} color={Palette.deepCharcoal} />
              <Text style={styles.qrCodeString}>{qrCode}</Text>
            </View>

            <Text style={styles.qrInstructions}>
              Show this QR pass to the front desk instructor upon arrival at {classDetails.location}.
            </Text>

            <Pressable style={styles.closeBtn} onPress={() => setShowQR(false)}>
              <Text style={styles.closeBtnText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: 6,
    ...Shadows,
  },
  cancelledCard: {
    opacity: 0.65,
    backgroundColor: Palette.softBeige,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryBadge: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  upcomingBadge: {
    backgroundColor: Palette.sageLight,
  },
  completedBadge: {
    backgroundColor: Palette.softBeige,
  },
  cancelledBadge: {
    backgroundColor: Palette.terracottaLight,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Palette.softBeige,
    gap: 6,
  },
  meetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  meetBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  qrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  qrBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  cancelBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.earthyTerracotta,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Palette.warmIvory,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  modalHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.mutedSage,
    textAlign: 'center',
  },
  modalDate: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    marginBottom: Spacing.three,
  },
  qrContainer: {
    backgroundColor: Palette.pureWhite,
    padding: Spacing.three,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.borderSand,
    marginBottom: Spacing.three,
  },
  qrCodeString: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.charcoalMuted,
    marginTop: 8,
    letterSpacing: 1,
  },
  qrInstructions: {
    fontSize: 12,
    color: Palette.charcoalMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: Spacing.four,
  },
  closeBtn: {
    backgroundColor: Palette.mutedSage,
    width: '100%',
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

import React from 'react';
import { Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

interface NotificationSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  visible,
  onClose,
}) => {
  const { notificationSettings, updateNotificationSettings } = useApp();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="notifications-outline" size={24} color={Palette.mutedSage} />
              <Text style={styles.title}>Notification Preferences</Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          <View style={styles.toggleList}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleLabel}>Class Reminders</Text>
                <Text style={styles.toggleSub}>Get alerted 1 hour before scheduled yoga sessions.</Text>
              </View>
              <Switch
                value={notificationSettings.classReminders}
                onValueChange={(val) => updateNotificationSettings({ classReminders: val })}
                trackColor={{ false: Palette.borderSand, true: Palette.mutedSage }}
                thumbColor={Palette.pureWhite}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleLabel}>Booking Updates</Text>
                <Text style={styles.toggleSub}>Confirmations & digital QR pass alerts.</Text>
              </View>
              <Switch
                value={notificationSettings.bookingUpdates}
                onValueChange={(val) => updateNotificationSettings({ bookingUpdates: val })}
                trackColor={{ false: Palette.borderSand, true: Palette.mutedSage }}
                thumbColor={Palette.pureWhite}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleLabel}>Membership Reminders</Text>
                <Text style={styles.toggleSub}>Reminders 30 days & 7 days before pass expiry.</Text>
              </View>
              <Switch
                value={notificationSettings.membershipReminders}
                onValueChange={(val) => updateNotificationSettings({ membershipReminders: val })}
                trackColor={{ false: Palette.borderSand, true: Palette.mutedSage }}
                thumbColor={Palette.pureWhite}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleLabel}>Order Updates</Text>
                <Text style={styles.toggleSub}>Dispatch, tracking, & delivery status notifications.</Text>
              </View>
              <Switch
                value={notificationSettings.orderUpdates}
                onValueChange={(val) => updateNotificationSettings({ orderUpdates: val })}
                trackColor={{ false: Palette.borderSand, true: Palette.mutedSage }}
                thumbColor={Palette.pureWhite}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleTextGroup}>
                <Text style={styles.toggleLabel}>Offers & Promotions</Text>
                <Text style={styles.toggleSub}>Special studio discounts on equipment & passes.</Text>
              </View>
              <Switch
                value={notificationSettings.offersPromotions}
                onValueChange={(val) => updateNotificationSettings({ offersPromotions: val })}
                trackColor={{ false: Palette.borderSand, true: Palette.mutedSage }}
                thumbColor={Palette.pureWhite}
              />
            </View>
          </View>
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
  toggleList: {
    gap: Spacing.three,
    marginVertical: Spacing.two,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.pureWhite,
    padding: Spacing.three,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  toggleTextGroup: {
    flex: 1,
    paddingRight: Spacing.three,
    gap: 2,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  toggleSub: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
});

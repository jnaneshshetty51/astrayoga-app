import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { YogaCategory } from '@/types';
import { useApp } from '@/context/AppContext';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const CATEGORIES: YogaCategory[] = ['Hatha', 'Vinyasa', 'Meditation', 'Pranayama'];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ visible, onClose }) => {
  const { user, updateUser } = useApp();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [preferredStyle, setPreferredStyle] = useState<YogaCategory>(user.preferredStyle || 'Vinyasa');

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setPreferredStyle(user.preferredStyle || 'Vinyasa');
  }, [user, visible]);

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) {
      return;
    }
    await updateUser({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredStyle,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Edit Profile</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {/* Form Fields */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={Palette.charcoalLight}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="your.email@example.com"
              placeholderTextColor={Palette.charcoalLight}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98450 00000"
              placeholderTextColor={Palette.charcoalLight}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Preferred Yoga Style</Text>
            <View style={styles.categoryPills}>
              {CATEGORIES.map((cat) => {
                const isSelected = preferredStyle === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setPreferredStyle(cat)}
                    style={[styles.pill, isSelected && styles.selectedPill]}>
                    <Text style={[styles.pillText, isSelected && styles.selectedPillText]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </Pressable>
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
    marginBottom: Spacing.one,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  formGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 15,
    color: Palette.deepCharcoal,
  },
  categoryPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: 4,
  },
  pill: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  selectedPill: {
    backgroundColor: Palette.mutedSage,
    borderColor: Palette.mutedSage,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.deepCharcoal,
  },
  selectedPillText: {
    color: Palette.pureWhite,
  },
  actions: {
    marginTop: Spacing.two,
  },
  saveBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

interface AddressesModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AddressesModal: React.FC<AddressesModalProps> = ({ visible, onClose }) => {
  const { addresses, addAddress, setDefaultAddress, deleteAddress, showToast } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState<'Home' | 'Work' | 'Studio' | 'Other'>('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('560038');

  const handleSaveAddress = async () => {
    if (!fullName.trim() || !phone.trim() || !street.trim() || !pincode.trim()) {
      showToast('Please complete all address fields.');
      return;
    }

    await addAddress({
      label,
      fullName: fullName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      isDefault: addresses.length === 0,
    });

    setShowAddForm(false);
    setFullName('');
    setPhone('');
    setStreet('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="location-outline" size={24} color={Palette.mutedSage} />
              <Text style={styles.title}>Delivery Addresses</Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {showAddForm ? (
            <ScrollView contentContainerStyle={styles.formScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionTitle}>Add New Address</Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Address Label</Text>
                <View style={styles.pillRow}>
                  {(['Home', 'Work', 'Studio', 'Other'] as const).map((l) => (
                    <Pressable
                      key={l}
                      style={[styles.pill, label === l && styles.selectedPill]}
                      onPress={() => setLabel(l)}>
                      <Text style={[styles.pillText, label === l && styles.selectedPillText]}>
                        {l}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Recipient Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Jnanesh Shetty"
                  placeholderTextColor={Palette.charcoalLight}
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 98450 12345"
                  placeholderTextColor={Palette.charcoalLight}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Flat / House No. / Street Address</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Flat 402, Green View Apartments, Indiranagar"
                  placeholderTextColor={Palette.charcoalLight}
                  value={street}
                  onChangeText={setStreet}
                  multiline
                />
              </View>

              <View style={styles.rowTwo}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>City</Text>
                  <TextInput style={styles.input} value={city} onChangeText={setCity} />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>PIN Code</Text>
                  <TextInput
                    style={styles.input}
                    value={pincode}
                    onChangeText={setPincode}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <View style={styles.actionRow}>
                <Pressable style={styles.cancelBtn} onPress={() => setShowAddForm(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.saveBtn} onPress={handleSaveAddress}>
                  <Text style={styles.saveBtnText}>Save Address</Text>
                </Pressable>
              </View>
            </ScrollView>
          ) : (
            <ScrollView contentContainerStyle={styles.listScroll} showsVerticalScrollIndicator={false}>
              {addresses.map((addr) => (
                <View key={addr.id} style={[styles.addressCard, addr.isDefault && styles.defaultCard]}>
                  <View style={styles.cardHeader}>
                    <View style={styles.badgeRow}>
                      <View style={styles.labelBadge}>
                        <Text style={styles.labelBadgeText}>{addr.label}</Text>
                      </View>
                      {addr.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                        </View>
                      )}
                    </View>

                    <Pressable onPress={() => deleteAddress(addr.id)}>
                      <Ionicons name="trash-outline" size={18} color={Palette.earthyTerracotta} />
                    </Pressable>
                  </View>

                  <Text style={styles.cardName}>{addr.fullName}</Text>
                  <Text style={styles.cardStreet}>
                    {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                  </Text>
                  <Text style={styles.cardPhone}>Phone: {addr.phone}</Text>

                  {!addr.isDefault && (
                    <Pressable
                      style={styles.setDefaultBtn}
                      onPress={() => setDefaultAddress(addr.id)}>
                      <Text style={styles.setDefaultText}>Set as Default Shipping Address</Text>
                    </Pressable>
                  )}
                </View>
              ))}

              <Pressable style={styles.addBtn} onPress={() => setShowAddForm(true)}>
                <Ionicons name="add-circle-outline" size={20} color={Palette.pureWhite} />
                <Text style={styles.addBtnText}>Add New Delivery Address</Text>
              </Pressable>
            </ScrollView>
          )}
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
  addressCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: 6,
    ...Shadows,
  },
  defaultCard: {
    borderColor: Palette.mutedSage,
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  labelBadge: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  labelBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  defaultBadge: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  cardStreet: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    lineHeight: 18,
  },
  cardPhone: {
    fontSize: 12,
    color: Palette.charcoalLight,
  },
  setDefaultBtn: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
  },
  setDefaultText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  addBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.two,
    ...Shadows,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  formScroll: {
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  sectionTitle: {
    fontSize: 16,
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
  },
  input: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 14,
    color: Palette.deepCharcoal,
  },
  textArea: {
    height: 64,
    textAlignVertical: 'top',
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  selectedPill: {
    backgroundColor: Palette.mutedSage,
    borderColor: Palette.mutedSage,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.deepCharcoal,
  },
  selectedPillText: {
    color: Palette.pureWhite,
  },
  rowTwo: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  saveBtn: {
    flex: 2,
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    ...Shadows,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

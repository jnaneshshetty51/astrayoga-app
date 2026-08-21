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
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

interface PersonalInformationModalProps {
  visible: boolean;
  onClose: () => void;
}

export const PersonalInformationModal: React.FC<PersonalInformationModalProps> = ({
  visible,
  onClose,
}) => {
  const { user, updateUser, showToast } = useApp();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [dob, setDob] = useState(user.dob || '1996-05-14');
  const [gender, setGender] = useState(user.gender || 'Female');
  const [experienceLevel, setExperienceLevel] = useState(user.experienceLevel || 'Intermediate');

  const [verificationStep, setVerificationStep] = useState(false);
  const [otp, setOtp] = useState('7890');
  const [pendingUpdate, setPendingUpdate] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    // Check if email or phone changed
    const emailChanged = email.trim().toLowerCase() !== user.email.toLowerCase();
    const phoneChanged = phone.trim() !== user.phone;

    if (emailChanged || phoneChanged) {
      setPendingUpdate({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        dob,
        gender,
        experienceLevel,
      });
      setVerificationStep(true);
      showToast('Verification code sent to new email/phone.');
      return;
    }

    setLoading(true);
    await updateUser({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      dob,
      gender: gender as any,
      experienceLevel: experienceLevel as any,
    });
    setLoading(false);
    onClose();
  };

  const handleConfirmVerification = async () => {
    if (otp.length < 4) {
      showToast('Please enter valid 4-digit code.');
      return;
    }
    setLoading(true);
    if (pendingUpdate) {
      await updateUser(pendingUpdate);
    }
    setLoading(false);
    setVerificationStep(false);
    showToast('Contact details verified & updated!');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="person-circle-outline" size={24} color={Palette.mutedSage} />
              <Text style={styles.title}>Personal Information</Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {verificationStep ? (
            <View style={styles.verificationBox}>
              <Text style={styles.verifyTitle}>Verify Contact Change</Text>
              <Text style={styles.verifySub}>
                Enter the 4-digit code sent to confirm updating your email or phone number.
              </Text>

              <View style={styles.otpBoxContainer}>
                <TextInput
                  style={styles.otpInput}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={4}
                />
                <Text style={styles.hintText}>Demo OTP: 7890</Text>
              </View>

              <Pressable style={styles.saveBtn} onPress={handleConfirmVerification} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={Palette.pureWhite} />
                ) : (
                  <Text style={styles.saveBtnText}>Verify & Save Changes</Text>
                )}
              </Pressable>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.formScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput style={styles.input} value={name} onChangeText={setName} />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email Address (Requires Verification)</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Phone Number (Requires Verification)</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Date of Birth</Text>
                <TextInput
                  style={styles.input}
                  value={dob}
                  onChangeText={setDob}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Palette.charcoalLight}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Gender</Text>
                <View style={styles.pillRow}>
                  {['Female', 'Male', 'Non-binary', 'Prefer not to say'].map((g) => (
                    <Pressable
                      key={g}
                      style={[styles.pill, gender === g && styles.selectedPill]}
                      onPress={() => setGender(g as any)}>
                      <Text style={[styles.pillText, gender === g && styles.selectedPillText]}>
                        {g}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Yoga Experience Level</Text>
                <View style={styles.pillRow}>
                  {['Beginner', 'Intermediate', 'Advanced', 'All Levels'].map((lvl) => (
                    <Pressable
                      key={lvl}
                      style={[styles.pill, experienceLevel === lvl && styles.selectedPill]}
                      onPress={() => setExperienceLevel(lvl as any)}>
                      <Text style={[styles.pillText, experienceLevel === lvl && styles.selectedPillText]}>
                        {lvl}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <Pressable style={styles.saveBtn} onPress={handleSave} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={Palette.pureWhite} />
                ) : (
                  <Text style={styles.saveBtnText}>Save Profile Changes</Text>
                )}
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
  formScroll: {
    gap: Spacing.three,
    paddingBottom: Spacing.four,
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
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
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
  saveBtn: {
    backgroundColor: Palette.mutedSage,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    marginTop: Spacing.two,
    ...Shadows,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  verificationBox: {
    paddingVertical: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
  },
  verifyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  verifySub: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    textAlign: 'center',
  },
  otpBoxContainer: {
    alignItems: 'center',
    gap: 6,
    marginVertical: Spacing.two,
  },
  otpInput: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 2,
    borderColor: Palette.mutedSage,
    borderRadius: BorderRadius.lg,
    fontSize: 28,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    textAlign: 'center',
    letterSpacing: 12,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    width: 200,
  },
  hintText: {
    fontSize: 12,
    color: Palette.mutedSage,
    fontWeight: '600',
  },
});

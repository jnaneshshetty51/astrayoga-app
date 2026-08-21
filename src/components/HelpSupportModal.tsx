import React, { useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { FAQ_DATA } from '@/data/mockYogaData';

interface HelpSupportModalProps {
  visible: boolean;
  onClose: () => void;
}

export const HelpSupportModal: React.FC<HelpSupportModalProps> = ({ visible, onClose }) => {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  const handleCallStudio = () => {
    Linking.openURL('tel:9845647939');
  };

  const handleWhatsAppStudio = () => {
    Linking.openURL('https://wa.me/919845647939?text=Hello%20Astra%20Yoga%20Studio');
  };

  const handleEmailStudio = () => {
    Linking.openURL('mailto:support@astrayoga.com?subject=Studio%20Enquiry');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="help-buoy-outline" size={24} color={Palette.mutedSage} />
              <Text style={styles.title}>Help & Studio Support</Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Direct Studio Channels */}
            <Text style={styles.sectionTitle}>Contact Studio Directly</Text>
            <View style={styles.contactRow}>
              <Pressable style={styles.contactCard} onPress={handleCallStudio}>
                <Ionicons name="call-outline" size={22} color={Palette.mutedSage} />
                <Text style={styles.contactLabel}>Call Shala</Text>
                <Text style={styles.contactVal}>9845647939</Text>
              </Pressable>

              <Pressable style={styles.contactCard} onPress={handleWhatsAppStudio}>
                <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
                <Text style={styles.contactLabel}>WhatsApp</Text>
                <Text style={styles.contactVal}>Instant Chat</Text>
              </Pressable>

              <Pressable style={styles.contactCard} onPress={handleEmailStudio}>
                <Ionicons name="mail-outline" size={22} color={Palette.mutedSage} />
                <Text style={styles.contactLabel}>Email Us</Text>
                <Text style={styles.contactVal}>support@...</Text>
              </Pressable>
            </View>

            {/* FAQ Accordion */}
            <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
            <View style={styles.faqList}>
              {FAQ_DATA.map((faq, idx) => {
                const isExpanded = expandedIdx === idx;
                return (
                  <View key={idx} style={styles.faqCard}>
                    <Pressable
                      style={styles.faqHeader}
                      onPress={() => setExpandedIdx(isExpanded ? null : idx)}>
                      <Text style={styles.faqQuestion}>{faq.question}</Text>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={Palette.charcoalMuted}
                      />
                    </Pressable>

                    {isExpanded && (
                      <View style={styles.faqBody}>
                        <Text style={styles.faqAnswer}>{faq.answer}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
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
  scrollContent: {
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.one,
  },
  contactRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  contactCard: {
    flex: 1,
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  contactLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  contactVal: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  faqList: {
    gap: Spacing.two,
  },
  faqCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    overflow: 'hidden',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.three,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    paddingRight: 8,
  },
  faqBody: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
    paddingTop: Spacing.two,
  },
  faqAnswer: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    lineHeight: 18,
  },
});

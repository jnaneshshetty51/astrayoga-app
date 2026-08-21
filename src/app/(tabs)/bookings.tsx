import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { BookingCard } from '@/components/BookingCard';

export default function BookingsScreen() {
  const router = useRouter();
  const { bookings } = useApp();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');

  const upcomingBookings = bookings.filter((b) => b.status === 'upcoming');
  const historyBookings = bookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled'
  );

  const currentList = activeTab === 'upcoming' ? upcomingBookings : historyBookings;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>Manage your upcoming & past yoga sessions</Text>

        {/* Segmented Control Switcher */}
        <View style={styles.segmentedControl}>
          <Pressable
            style={[styles.segmentBtn, activeTab === 'upcoming' && styles.activeSegmentBtn]}
            onPress={() => setActiveTab('upcoming')}>
            <Text style={[styles.segmentText, activeTab === 'upcoming' && styles.activeSegmentText]}>
              Upcoming ({upcomingBookings.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.segmentBtn, activeTab === 'history' && styles.activeSegmentBtn]}
            onPress={() => setActiveTab('history')}>
            <Text style={[styles.segmentText, activeTab === 'history' && styles.activeSegmentText]}>
              History ({historyBookings.length})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bookings List */}
      <FlatList
        data={currentList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BookingCard booking={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="ticket-outline" size={54} color={Palette.charcoalLight} />
            <Text style={styles.emptyTitle}>
              {activeTab === 'upcoming' ? 'No Upcoming Bookings' : 'No Booking History'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'upcoming'
                ? "You haven't reserved any yoga classes yet. Browse our schedule and start your practice."
                : 'Completed and cancelled class records will appear here.'}
            </Text>

            {activeTab === 'upcoming' && (
              <Pressable style={styles.exploreBtn} onPress={() => router.push('/(tabs)/classes')}>
                <Ionicons name="flower-outline" size={16} color={Palette.pureWhite} />
                <Text style={styles.exploreBtnText}>Explore Classes</Text>
              </Pressable>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    marginTop: 2,
    marginBottom: Spacing.three,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  activeSegmentBtn: {
    backgroundColor: Palette.mutedSage,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  activeSegmentText: {
    color: Palette.pureWhite,
  },
  listContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.six,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.two,
  },
  exploreBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

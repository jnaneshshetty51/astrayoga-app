import React from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { ClassCard } from '@/components/ClassCard';
import { ClassType, YogaCategory } from '@/types';

const CATEGORIES: (YogaCategory | 'All')[] = [
  'All',
  'Hatha',
  'Vinyasa',
  'Meditation',
  'Pranayama',
];

export default function ClassesScreen() {
  const {
    classes,
    selectedCategory,
    setSelectedCategory,
    selectedClassType,
    setSelectedClassType,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const filteredClasses = classes.filter((c) => {
    const matchesCategory =
      selectedCategory === 'All' || c.category === selectedCategory;
    const matchesType =
      selectedClassType === 'All' || c.classType === selectedClassType;
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesType && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Studio Classes</Text>
        <Text style={styles.subtitle}>Daily Group & 1-on-1 Personal Sessions</Text>
      </View>

      {/* Group vs 1-on-1 Class Type Toggle */}
      <View style={styles.typeSegmentContainer}>
        <Pressable
          style={[styles.typeBtn, selectedClassType === 'All' && styles.activeTypeBtn]}
          onPress={() => setSelectedClassType('All')}>
          <Text style={[styles.typeText, selectedClassType === 'All' && styles.activeTypeText]}>
            All Classes
          </Text>
        </Pressable>

        <Pressable
          style={[styles.typeBtn, selectedClassType === 'Group' && styles.activeTypeBtn]}
          onPress={() => setSelectedClassType('Group')}>
          <Text style={[styles.typeText, selectedClassType === 'Group' && styles.activeTypeText]}>
            Group Classes
          </Text>
        </Pressable>

        <Pressable
          style={[styles.typeBtn, selectedClassType === '1-on-1' && styles.activeTypeBtn]}
          onPress={() => setSelectedClassType('1-on-1')}>
          <Text style={[styles.typeText, selectedClassType === '1-on-1' && styles.activeTypeText]}>
            1-on-1 Private
          </Text>
        </Pressable>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={Palette.charcoalMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search class title or instructor..."
          placeholderTextColor={Palette.charcoalLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={Palette.charcoalMuted} />
          </Pressable>
        )}
      </View>

      {/* Category Pills Filter */}
      <View style={styles.categoryBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.categoryPill,
                selectedCategory === cat && styles.activeCategoryPill,
              ]}
              onPress={() => setSelectedCategory(cat)}>
              <Text
                style={[
                  styles.categoryPillText,
                  selectedCategory === cat && styles.activeCategoryPillText,
                ]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Class List */}
      <FlatList
        data={filteredClasses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <ClassCard item={item} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color={Palette.charcoalLight} />
            <Text style={styles.emptyTitle}>No Studio Classes Found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your category filter or search query.
            </Text>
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
    fontSize: 24,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    marginTop: 2,
  },
  typeSegmentContainer: {
    flexDirection: 'row',
    backgroundColor: Palette.softBeige,
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.two,
    borderRadius: BorderRadius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  activeTypeBtn: {
    backgroundColor: Palette.mutedSage,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  activeTypeText: {
    color: Palette.pureWhite,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.pureWhite,
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.two,
    paddingHorizontal: Spacing.three,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.deepCharcoal,
  },
  categoryBar: {
    marginBottom: Spacing.two,
  },
  categoryScroll: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  categoryPill: {
    backgroundColor: Palette.pureWhite,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  activeCategoryPill: {
    backgroundColor: Palette.sageDark,
    borderColor: Palette.sageDark,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.deepCharcoal,
  },
  activeCategoryPillText: {
    color: Palette.pureWhite,
  },
  listContent: {
    paddingHorizontal: Spacing.four,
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
  },
});

import React, { useState } from 'react';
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
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { ProductCard } from '@/components/ProductCard';
import { CartDrawer } from '@/components/CartDrawer';
import { ProductCategory } from '@/types';

const PRODUCT_CATEGORIES: (ProductCategory | 'All')[] = [
  'All',
  'Mats',
  'Blocks',
  'Accessories',
  'Cushions',
  'Clothing',
  'Hydration',
];

export default function ShopScreen() {
  const { products, cart, cartTotal } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Yoga Shop</Text>
          <Text style={styles.subtitle}>Official Astra Studio Gear & Equipment</Text>
        </View>

        <Pressable style={styles.cartHeaderBtn} onPress={() => setShowCartDrawer(true)}>
          <Ionicons name="cart" size={22} color={Palette.pureWhite} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={Palette.charcoalMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search mats, blocks, straps, cushions..."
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

      {/* Category Pills Bar */}
      <View style={styles.categoryBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}>
          {PRODUCT_CATEGORIES.map((cat) => (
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

      {/* Products Grid */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <ProductCard product={item} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="bag-handle-outline" size={48} color={Palette.charcoalLight} />
            <Text style={styles.emptyTitle}>No Products Found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your category filter or search query.
            </Text>
          </View>
        }
      />

      {/* Floating Bottom Cart Bar */}
      {cartCount > 0 && (
        <View style={styles.floatingCartBar}>
          <View>
            <Text style={styles.floatingCartCount}>{cartCount} Item(s) in Cart</Text>
            <Text style={styles.floatingCartTotal}>₹{cartTotal.toLocaleString('en-IN')}</Text>
          </View>

          <Pressable style={styles.viewCartBtn} onPress={() => setShowCartDrawer(true)}>
            <Text style={styles.viewCartText}>View Cart & Checkout</Text>
            <Ionicons name="arrow-forward" size={14} color={Palette.pureWhite} />
          </Pressable>
        </View>
      )}

      {/* Cart Slide-up Drawer */}
      <CartDrawer visible={showCartDrawer} onClose={() => setShowCartDrawer(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  },
  cartHeaderBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.mutedSage,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: Palette.earthyTerracotta,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.pureWhite,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '800',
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
    paddingBottom: Spacing.six + 40,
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
  floatingCartBar: {
    position: 'absolute',
    bottom: Spacing.two,
    left: Spacing.four,
    right: Spacing.four,
    backgroundColor: '#0C2340',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows,
  },
  floatingCartCount: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '600',
  },
  floatingCartTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  viewCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.earthyTerracotta,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  viewCartText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

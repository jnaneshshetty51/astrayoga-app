import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { Product } from '@/types';
import { useApp } from '@/context/AppContext';
import { RazorpayModal } from '@/components/RazorpayModal';

interface ProductCardProps {
  product: Product;
  horizontal?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, horizontal = false }) => {
  const { addToCart, checkoutCart } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [showRzp, setShowRzp] = useState(false);

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    setShowRzp(true);
  };

  const handleRzpSuccess = async (paymentId: string) => {
    setShowRzp(false);
    // Add item to temporary cart and checkout
    addToCart(product, quantity);
    await checkoutCart('Express Studio Store Direct Purchase');
  };

  return (
    <View style={[styles.card, horizontal ? styles.horizontalCard : styles.verticalCard]}>
      {/* Product Image */}
      <View style={horizontal ? styles.horizontalImageContainer : styles.imageContainer}>
        <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{product.category}</Text>
        </View>

        {product.stock <= 5 && (
          <View style={styles.lowStockBadge}>
            <Text style={styles.lowStockText}>Only {product.stock} left</Text>
          </View>
        )}
      </View>

      {/* Product Body */}
      <View style={styles.content}>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={13} color={Palette.amberGold} />
          <Text style={styles.ratingText}>{product.rating}</Text>
          <Text style={styles.stockStatus}>• Studio Official</Text>
        </View>

        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={styles.price}>₹{product.price.toLocaleString('en-IN')}</Text>

        {/* Quantity & Actions */}
        <View style={styles.actionRow}>
          <View style={styles.quantityStepper}>
            <Pressable
              style={styles.qtyBtn}
              onPress={() => setQuantity(Math.max(1, quantity - 1))}>
              <Text style={styles.qtyBtnText}>-</Text>
            </Pressable>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <Pressable
              style={styles.qtyBtn}
              onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}>
              <Text style={styles.qtyBtnText}>+</Text>
            </Pressable>
          </View>

          <View style={styles.btnGroup}>
            <Pressable style={styles.cartIconBtn} onPress={handleAddToCart}>
              <Ionicons name="cart-outline" size={18} color={Palette.mutedSage} />
            </Pressable>

            <Pressable style={styles.buyNowBtn} onPress={handleBuyNow}>
              <Text style={styles.buyNowText}>Buy Now</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Razorpay Direct Buy Modal */}
      <RazorpayModal
        visible={showRzp}
        amount={product.price * quantity}
        title={product.name}
        subtitle={`Qty: ${quantity} • Official Studio Store`}
        onClose={() => setShowRzp(false)}
        onSuccess={handleRzpSuccess}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    overflow: 'hidden',
    ...Shadows,
  },
  verticalCard: {
    width: '100%',
    marginBottom: Spacing.three,
  },
  horizontalCard: {
    width: 240,
    marginRight: Spacing.three,
  },
  imageContainer: {
    height: 160,
    width: '100%',
    position: 'relative',
  },
  horizontalImageContainer: {
    height: 130,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: Spacing.two,
    left: Spacing.two,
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
  lowStockBadge: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    backgroundColor: Palette.terracottaLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  lowStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
  },
  content: {
    padding: Spacing.three,
    gap: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  stockStatus: {
    fontSize: 11,
    color: Palette.mutedSage,
    fontWeight: '600',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    letterSpacing: -0.2,
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
    marginVertical: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Palette.softBeige,
  },
  quantityStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  qtyValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    paddingHorizontal: 6,
  },
  btnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  cartIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyNowBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  buyNowText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

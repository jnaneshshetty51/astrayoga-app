import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { RazorpayModal } from '@/components/RazorpayModal';

interface CartDrawerProps {
  visible: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ visible, onClose }) => {
  const { cart, cartTotal, updateCartQuantity, removeFromCart, checkoutCart } = useApp();
  const [address, setAddress] = useState('Flat 402, Green View Apartments, Indiranagar, Bengaluru');
  const [showRzp, setShowRzp] = useState(false);

  const handleCheckoutPress = () => {
    if (cart.length === 0) return;
    setShowRzp(true);
  };

  const handleRzpSuccess = async (paymentId: string) => {
    setShowRzp(false);
    await checkoutCart(address);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="cart" size={22} color={Palette.mutedSage} />
              <Text style={styles.title}>Studio Shopping Cart</Text>
            </View>

            <Pressable onPress={onClose}>
              <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
            </Pressable>
          </View>

          {/* Cart Items List */}
          {cart.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="bag-handle-outline" size={48} color={Palette.charcoalLight} />
              <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
              <Text style={styles.emptySubtitle}>
                Add official yoga mats, blocks, accessories & meditation cushions from our store.
              </Text>
            </View>
          ) : (
            <FlatList
              data={cart}
              keyExtractor={(item) => item.product.id}
              contentContainerStyle={styles.cartList}
              renderItem={({ item }) => (
                <View style={styles.cartItemCard}>
                  <Image source={{ uri: item.product.imageUrl }} style={styles.thumb} />

                  <View style={styles.itemMeta}>
                    <Text style={styles.itemCategory}>{item.product.category}</Text>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.product.name}
                    </Text>
                    <Text style={styles.itemPrice}>
                      ₹{item.product.price.toLocaleString('en-IN')}
                    </Text>
                  </View>

                  <View style={styles.rightActions}>
                    <View style={styles.stepper}>
                      <Pressable
                        style={styles.stepBtn}
                        onPress={() => updateCartQuantity(item.product.id, item.quantity - 1)}>
                        <Text style={styles.stepText}>-</Text>
                      </Pressable>
                      <Text style={styles.stepVal}>{item.quantity}</Text>
                      <Pressable
                        style={styles.stepBtn}
                        onPress={() => updateCartQuantity(item.product.id, item.quantity + 1)}>
                        <Text style={styles.stepText}>+</Text>
                      </Pressable>
                    </View>

                    <Pressable onPress={() => removeFromCart(item.product.id)}>
                      <Ionicons name="trash-outline" size={16} color={Palette.earthyTerracotta} />
                    </Pressable>
                  </View>
                </View>
              )}
            />
          )}

          {/* Delivery & Checkout Footer */}
          {cart.length > 0 && (
            <View style={styles.footer}>
              <View style={styles.addressBox}>
                <Text style={styles.addressLabel}>Delivery Address</Text>
                <TextInput
                  style={styles.addressInput}
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Enter studio pickup or home delivery address"
                />
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalValue}>₹{cartTotal.toLocaleString('en-IN')}</Text>
              </View>

              <Pressable style={styles.checkoutBtn} onPress={handleCheckoutPress}>
                <Ionicons name="card-outline" size={18} color={Palette.pureWhite} />
                <Text style={styles.checkoutBtnText}>Pay ₹{cartTotal.toLocaleString('en-IN')} via Razorpay</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>

      {/* Razorpay Gateway */}
      <RazorpayModal
        visible={showRzp}
        amount={cartTotal}
        title="Studio Shop Order Checkout"
        subtitle={`${cart.length} item(s) • Official Astra Yoga Store`}
        onClose={() => setShowRzp(false)}
        onSuccess={handleRzpSuccess}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '85%',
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
    gap: Spacing.two,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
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
  cartList: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  cartItemCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.sm,
  },
  itemMeta: {
    flex: 1,
    gap: 2,
  },
  itemCategory: {
    fontSize: 9,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
    textTransform: 'uppercase',
  },
  itemName: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: Palette.mutedSage,
  },
  rightActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  stepBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  stepVal: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
    paddingHorizontal: 6,
  },
  footer: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
  },
  addressBox: {
    gap: 4,
  },
  addressLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  addressInput: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    fontSize: 13,
    color: Palette.deepCharcoal,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
  },
  checkoutBtn: {
    backgroundColor: '#0C2340',
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});

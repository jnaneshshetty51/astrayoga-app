import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { Order } from '@/types';

interface OrderCardProps {
  order: Order;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order }) => {
  const isDelivered = order.status === 'Delivered';
  const isShipped = order.status === 'Shipped';

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.orderId}>Order #{order.id}</Text>
          <Text style={styles.orderDate}>Placed on {order.date}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            isDelivered
              ? styles.deliveredBadge
              : isShipped
                ? styles.shippedBadge
                : styles.processingBadge,
          ]}>
          <Ionicons
            name={
              isDelivered
                ? 'checkmark-circle-outline'
                : isShipped
                  ? 'airplane-outline'
                  : 'time-outline'
            }
            size={12}
            color={
              isDelivered
                ? Palette.mutedSage
                : isShipped
                  ? Palette.amberGold
                  : Palette.earthyTerracotta
            }
          />
          <Text
            style={[
              styles.statusText,
              isDelivered
                ? { color: Palette.mutedSage }
                : isShipped
                  ? { color: Palette.amberGold }
                  : { color: Palette.earthyTerracotta },
            ]}>
            {order.status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Items list */}
      <View style={styles.itemsList}>
        {order.items.map((item, idx) => (
          <View key={idx} style={styles.itemRow}>
            <Image source={{ uri: item.product.imageUrl }} style={styles.itemThumb} />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.product.name}
              </Text>
              <Text style={styles.itemSub}>
                Qty: {item.quantity} • ₹{item.product.price.toLocaleString('en-IN')} each
              </Text>
            </View>
            <Text style={styles.itemTotal}>
              ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
            </Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.paymentMethod}>Payment: {order.paymentMethod}</Text>
          <Text style={styles.rzpRef}>Ref: {order.razorpayPaymentId}</Text>
        </View>

        <View style={styles.totalGroup}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>₹{order.totalAmount.toLocaleString('en-IN')}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: Spacing.two,
    ...Shadows,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Palette.softBeige,
  },
  orderId: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  orderDate: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  deliveredBadge: {
    backgroundColor: Palette.sageLight,
  },
  shippedBadge: {
    backgroundColor: Palette.goldLight,
  },
  processingBadge: {
    backgroundColor: Palette.terracottaLight,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  itemsList: {
    gap: Spacing.two,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  itemThumb: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  itemSub: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Palette.softBeige,
  },
  paymentMethod: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
  },
  rzpRef: {
    fontSize: 10,
    color: Palette.charcoalLight,
  },
  totalGroup: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.earthyTerracotta,
  },
});

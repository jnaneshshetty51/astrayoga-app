import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Booking, CartItem, Order, Product, UserMembership, UserProfile, YogaClass } from '@/types';
import { INITIAL_CLASSES, INITIAL_ORDERS, INITIAL_USER, PRODUCTS_DATA } from '@/data/mockYogaData';

export const SupabaseService = {
  // Check connection state
  isConfigured: () => isSupabaseConfigured,

  // Fetch Products catalog
  async getProducts(): Promise<Product[]> {
    if (!isSupabaseConfigured) return PRODUCTS_DATA;
    try {
      const { data, error } = await supabase.from('products').select('*');
      if (error || !data || data.length === 0) return PRODUCTS_DATA;
      return data.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        description: p.description,
        price: parseFloat(p.price),
        imageUrl: p.image_url,
        stock: p.stock,
        inStock: p.in_stock,
        rating: parseFloat(p.rating),
      }));
    } catch (e) {
      return PRODUCTS_DATA;
    }
  },

  // Fetch Scheduled Classes
  async getClasses(): Promise<YogaClass[]> {
    if (!isSupabaseConfigured) return INITIAL_CLASSES;
    try {
      const { data, error } = await supabase
        .from('classes')
        .select(`
          *,
          instructors ( name, avatar_url )
        `);
      if (error || !data || data.length === 0) return INITIAL_CLASSES;
      return data.map((c) => ({
        id: c.id,
        title: c.title,
        classType: c.class_type,
        category: c.category,
        instructorId: c.instructor_id,
        instructorName: c.instructors?.name || 'Aarav Mehta',
        instructorAvatar: c.instructors?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
        date: c.scheduled_date,
        displayDate: c.display_date,
        time: c.time_slot,
        durationMinutes: c.duration_minutes,
        level: c.level_tag,
        availableSeats: c.available_seats,
        totalSeats: c.total_seats,
        location: c.location,
        description: c.description,
        imageUrl: c.image_url,
        priceDisplay: c.price_display,
        isToday: c.is_today,
      }));
    } catch (e) {
      return INITIAL_CLASSES;
    }
  },

  // Create Class Booking
  async createBooking(userId: string, classItem: YogaClass): Promise<Booking> {
    const qr = `ASTRA-PASS-${Math.floor(1000 + Math.random() * 9000)}`;
    if (isSupabaseConfigured) {
      try {
        await supabase.from('bookings').insert({
          user_id: userId,
          class_id: classItem.id,
          status: 'upcoming',
          qr_code: qr,
        });
      } catch (e) {
        console.warn('Supabase booking insert error:', e);
      }
    }
    return {
      id: `b-${Date.now()}`,
      classId: classItem.id,
      bookedAt: new Date().toISOString(),
      status: 'upcoming',
      classDetails: classItem,
      qrCode: qr,
    };
  },

  // Create Shop Order & Items
  async createOrder(
    userId: string,
    items: CartItem[],
    totalAmount: number,
    deliveryAddress: string
  ): Promise<Order> {
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const rzpId = `pay_RZP_STORE_${Math.floor(10000 + Math.random() * 90000)}`;
    const dateStr = new Date().toISOString().split('T')[0];

    if (isSupabaseConfigured) {
      try {
        await supabase.from('orders').insert({
          id: orderId,
          user_id: userId,
          order_date: dateStr,
          total_amount: totalAmount,
          status: 'Processing',
          payment_method: 'UPI / Card (Razorpay)',
          razorpay_payment_id: rzpId,
          delivery_address: deliveryAddress,
        });

        const orderItemsPayload = items.map((i) => ({
          order_id: orderId,
          product_id: i.product.id,
          product_name: i.product.name,
          product_price: i.product.price,
          quantity: i.quantity,
          subtotal: i.product.price * i.quantity,
        }));

        await supabase.from('order_items').insert(orderItemsPayload);
      } catch (e) {
        console.warn('Supabase order insert error:', e);
      }
    }

    return {
      id: orderId,
      date: dateStr,
      items: [...items],
      totalAmount,
      status: 'Processing',
      paymentMethod: 'UPI / Card (Razorpay)',
      razorpayPaymentId: rzpId,
      deliveryAddress,
    };
  },

  // Subscribe Membership Record
  async createMembershipRecord(
    userId: string,
    planId: string,
    planTitle: string,
    planType: 'Group' | '1-on-1',
    amount: number,
    billingCycle: 'Monthly' | 'Annual'
  ): Promise<UserMembership> {
    const today = new Date();
    const expiry = new Date();
    if (billingCycle === 'Annual') {
      expiry.setFullYear(today.getFullYear() + 1);
    } else {
      expiry.setMonth(today.getMonth() + 1);
    }

    const rzpId = `pay_RZP_MEMBERSHIP_${Math.floor(10000 + Math.random() * 90000)}`;

    if (isSupabaseConfigured) {
      try {
        await supabase.from('user_memberships').insert({
          user_id: userId,
          plan_id: planId,
          plan_title: planTitle,
          type: planType,
          status: 'Active',
          start_date: today.toISOString().split('T')[0],
          expiry_date: expiry.toISOString().split('T')[0],
          amount_paid: amount,
          razorpay_payment_id: rzpId,
        });
      } catch (e) {
        console.warn('Supabase membership insert error:', e);
      }
    }

    return {
      planId,
      planTitle,
      type: planType,
      status: 'Active',
      startDate: today.toISOString().split('T')[0],
      expiryDate: expiry.toISOString().split('T')[0],
      amountPaid: amount,
      razorpayPaymentId: rzpId,
    };
  },
};

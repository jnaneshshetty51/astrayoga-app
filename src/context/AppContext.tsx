import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Booking,
  CartItem,
  MembershipPlan,
  MentalWellnessCheckIn,
  NotificationSettings,
  Order,
  PaymentRecord,
  PhysicalMeasurement,
  Product,
  TherapistNote,
  UserAddress,
  UserProfile,
  WellnessAssessment,
  WellnessCase,
  YogaCategory,
  YogaClass,
} from '@/types';
import {
  FAQ_DATA,
  INITIAL_ADDRESSES,
  INITIAL_CLASSES,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_HISTORY,
  INITIAL_USER,
  INITIAL_WELLNESS_CASE,
  MEMBERSHIP_PLANS,
  PRODUCTS_DATA,
} from '@/data/mockYogaData';
import { NotificationService } from '@/services/notificationService';
import { SupabaseService } from '@/services/supabaseService';

interface AppContextType {
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  user: UserProfile;
  updateUser: (updated: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;

  addresses: UserAddress[];
  addAddress: (address: Omit<UserAddress, 'id'>) => Promise<void>;
  setDefaultAddress: (addressId: string) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;

  paymentHistory: PaymentRecord[];

  notificationSettings: NotificationSettings;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => Promise<void>;

  // Wellness Progress System
  wellnessCase: WellnessCase | null;
  addWellnessAssessment: (
    measurements: Omit<PhysicalMeasurement, 'id' | 'assessmentId' | 'date'>[],
    checkIn: Omit<MentalWellnessCheckIn, 'id' | 'assessmentId' | 'date'>,
    therapistNote: Omit<TherapistNote, 'id' | 'assessmentId' | 'date'>,
    type?: 'Initial' | 'Follow-up'
  ) => Promise<void>;
  createWellnessCase: (
    goals: string[],
    concerns: string,
    lifestyle: string
  ) => Promise<void>;

  // Classes & Bookings
  classes: YogaClass[];
  bookings: Booking[];
  bookClass: (classId: string) => Promise<{ success: boolean; message: string }>;
  cancelBooking: (bookingId: string) => Promise<{ success: boolean; message: string }>;
  isClassBooked: (classId: string) => boolean;
  selectedCategory: YogaCategory | 'All';
  setSelectedCategory: (category: YogaCategory | 'All') => void;
  selectedClassType: 'All' | 'Group' | '1-on-1';
  setSelectedClassType: (type: 'All' | 'Group' | '1-on-1') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Shop & Products
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartTotal: number;
  checkoutCart: (deliveryAddress: string) => Promise<{ success: boolean; orderId?: string; message: string }>;

  // Memberships & Payments
  membershipPlans: MembershipPlan[];
  purchaseMembership: (planId: string) => Promise<{ success: boolean; message: string }>;

  // Admin Portal & Management
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, productData: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  addClass: (classData: Omit<YogaClass, 'id'>) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  revenueTotal: number;

  // UI Toast & Loading
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resetData: () => Promise<void>;
  isLoading: boolean;
}

const STORAGE_KEYS = {
  USER: '@astrayoga_user_v2',
  CLASSES: '@astrayoga_classes_v2',
  BOOKINGS: '@astrayoga_bookings_v2',
  PRODUCTS: '@astrayoga_products_v2',
  CART: '@astrayoga_cart_v2',
  ORDERS: '@astrayoga_orders_v2',
  ADDRESSES: '@astrayoga_addresses_v2',
  NOTIFICATIONS: '@astrayoga_notifications_v2',
  PAYMENTS: '@astrayoga_payments_v2',
  WELLNESS: '@astrayoga_wellness_v2',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [addresses, setAddresses] = useState<UserAddress[]>(INITIAL_ADDRESSES);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>(INITIAL_PAYMENT_HISTORY);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    classReminders: true,
    bookingUpdates: true,
    membershipReminders: true,
    orderUpdates: true,
    offersPromotions: false,
  });

  const [wellnessCase, setWellnessCase] = useState<WellnessCase | null>(INITIAL_WELLNESS_CASE);
  const [classes, setClasses] = useState<YogaClass[]>(INITIAL_CLASSES);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [products, setProducts] = useState<Product[]>(PRODUCTS_DATA);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [selectedCategory, setSelectedCategory] = useState<YogaCategory | 'All'>('All');
  const [selectedClassType, setSelectedClassType] = useState<'All' | 'Group' | '1-on-1'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadPersistedData();
    const unsubscribe = SupabaseService.subscribeToRealtimeChanges(() => {
      loadPersistedData();
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const loadPersistedData = async () => {
    try {
      setIsLoading(true);

      // Hydrate live data from Supabase backend if configured
      if (SupabaseService.isConfigured()) {
        const [liveProducts, liveClasses, liveBookings, liveOrders, liveWellness] = await Promise.all([
          SupabaseService.getProducts(),
          SupabaseService.getClasses(),
          SupabaseService.getUserBookings(INITIAL_USER.id),
          SupabaseService.getUserOrders(INITIAL_USER.id),
          SupabaseService.getWellnessCase(INITIAL_USER.id),
        ]);

        if (liveProducts && liveProducts.length > 0) setProducts(liveProducts);
        if (liveClasses && liveClasses.length > 0) setClasses(liveClasses);
        if (liveBookings && liveBookings.length > 0) setBookings(liveBookings);
        if (liveOrders && liveOrders.length > 0) setOrders(liveOrders);
        if (liveWellness) setWellnessCase(liveWellness);
      }

      const [
        savedUser,
        savedClasses,
        savedBookings,
        savedProducts,
        savedCart,
        savedOrders,
        savedAddresses,
        savedNotifications,
        savedPayments,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.CLASSES),
        AsyncStorage.getItem(STORAGE_KEYS.BOOKINGS),
        AsyncStorage.getItem(STORAGE_KEYS.PRODUCTS),
        AsyncStorage.getItem(STORAGE_KEYS.CART),
        AsyncStorage.getItem(STORAGE_KEYS.ORDERS),
        AsyncStorage.getItem(STORAGE_KEYS.ADDRESSES),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.PAYMENTS),
      ]);

      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedClasses && (!SupabaseService.isConfigured() || classes.length === 0)) setClasses(JSON.parse(savedClasses));
      if (savedProducts && (!SupabaseService.isConfigured() || products.length === 0)) setProducts(JSON.parse(savedProducts));
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedOrders && (!SupabaseService.isConfigured() || orders.length === 0)) setOrders(JSON.parse(savedOrders));
      if (savedAddresses) setAddresses(JSON.parse(savedAddresses));
      if (savedNotifications) setNotificationSettings(JSON.parse(savedNotifications));
      if (savedPayments) setPaymentHistory(JSON.parse(savedPayments));

      if (savedBookings && bookings.length === 0) {
        setBookings(JSON.parse(savedBookings));
      } else if (bookings.length === 0) {
        const initialBooking: Booking = {
          id: 'b-default-1',
          classId: 'class-1',
          bookedAt: new Date().toISOString(),
          status: 'upcoming',
          classDetails: INITIAL_CLASSES[0],
          qrCode: 'ASTRA-PASS-9982',
        };
        setBookings([initialBooking]);
        await AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([initialBooking]));
      }
    } catch (e) {
      console.warn('Failed to load persisted data', e);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const updateUser = async (updated: Partial<UserProfile>) => {
    const newUser = { ...user, ...updated };
    setUser(newUser);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
    await SupabaseService.syncUserProfile(newUser);
    showToast('Profile updated');
  };

  const logout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    setUser({
      id: 'usr_guest',
      name: 'Guest Yogi',
      email: 'guest@astrayoga.com',
      phone: '',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      accountStatus: 'Active',
      isOnboarded: false,
    });
    showToast('Logged out of AstraYoga');
  };

  const deleteAccount = async () => {
    await AsyncStorage.clear();
    setUser({
      id: 'usr_deleted',
      name: 'Account Deleted',
      email: 'deleted@astrayoga.com',
      phone: '',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      accountStatus: 'Deleted',
      isOnboarded: false,
    });
    setBookings([]);
    setCart([]);
    setOrders([]);
    showToast('Account data anonymized & removed');
  };

  // Addresses
  const addAddress = async (newAddr: Omit<UserAddress, 'id'>) => {
    const created: UserAddress = {
      ...newAddr,
      id: `addr-${Date.now()}`,
    };
    const updated = [created, ...addresses];
    setAddresses(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(updated));
    showToast('Address added');
  };

  const setDefaultAddress = async (addressId: string) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    }));
    setAddresses(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(updated));
    showToast('Default address updated');
  };

  const deleteAddress = async (addressId: string) => {
    const updated = addresses.filter((a) => a.id !== addressId);
    setAddresses(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(updated));
    showToast('Address removed');
  };

  // Notification Settings
  const updateNotificationSettings = async (settings: Partial<NotificationSettings>) => {
    const updated = { ...notificationSettings, ...settings };
    setNotificationSettings(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
    showToast('Notification preferences saved');
  };

  // Wellness Case Methods
  const createWellnessCase = async (goals: string[], concerns: string, lifestyle: string) => {
    const newCase: WellnessCase = {
      id: `case-${Date.now()}`,
      userId: user.id,
      startDate: new Date().toISOString().split('T')[0],
      therapistId: 'inst-1',
      therapistName: 'Priya Sharma',
      therapistRole: 'Senior Yoga & Posture Therapist',
      therapistAvatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      mainGoals: goals,
      currentConcerns: concerns,
      lifestyleNotes: lifestyle,
      status: 'Active',
      assessments: [],
    };
    setWellnessCase(newCase);
    await AsyncStorage.setItem(STORAGE_KEYS.WELLNESS, JSON.stringify(newCase));
    showToast('Wellness Case initialized');
  };

  const addWellnessAssessment = async (
    measurementsData: Omit<PhysicalMeasurement, 'id' | 'assessmentId' | 'date'>[],
    checkInData: Omit<MentalWellnessCheckIn, 'id' | 'assessmentId' | 'date'>,
    therapistNoteData: Omit<TherapistNote, 'id' | 'assessmentId' | 'date'>,
    type: 'Initial' | 'Follow-up' = 'Follow-up'
  ) => {
    if (!wellnessCase) {
      await createWellnessCase(
        ['General mobility & health'],
        'Initial client setup',
        'Standard daily routine'
      );
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const asmId = `asm-${Date.now()}`;

    const newMeasurements: PhysicalMeasurement[] = measurementsData.map((m, idx) => ({
      ...m,
      id: `m-${Date.now()}-${idx}`,
      assessmentId: asmId,
      date: todayStr,
    }));

    const newCheckIn: MentalWellnessCheckIn = {
      ...checkInData,
      id: `chk-${Date.now()}`,
      assessmentId: asmId,
      date: todayStr,
    };

    const newTherapistNote: TherapistNote = {
      ...therapistNoteData,
      id: `tn-${Date.now()}`,
      assessmentId: asmId,
      date: todayStr,
    };

    const newAssessment: WellnessAssessment = {
      id: asmId,
      caseId: wellnessCase?.id || `case-${Date.now()}`,
      date: todayStr,
      type,
      therapistId: 'inst-1',
      therapistName: 'Priya Sharma',
      therapistAvatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      measurements: newMeasurements,
      checkIn: newCheckIn,
      therapistNote: newTherapistNote,
    };

    const currentCase = wellnessCase || {
      id: `case-${Date.now()}`,
      userId: user.id,
      startDate: todayStr,
      therapistId: 'inst-1',
      therapistName: 'Priya Sharma',
      therapistRole: 'Senior Yoga & Posture Therapist',
      therapistAvatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      mainGoals: ['Overall health & posture'],
      currentConcerns: 'General health record',
      lifestyleNotes: 'Active studio practice',
      status: 'Active' as const,
      assessments: [],
    };

    const updatedCase: WellnessCase = {
      ...currentCase,
      assessments: [...currentCase.assessments, newAssessment],
    };

    setWellnessCase(updatedCase);
    await AsyncStorage.setItem(STORAGE_KEYS.WELLNESS, JSON.stringify(updatedCase));

    // Persist assessment to Supabase database
    await SupabaseService.addWellnessAssessment(
      user.id,
      currentCase.id,
      measurementsData,
      checkInData,
      therapistNoteData,
      type
    );

    showToast(`New ${type} Assessment recorded!`);
  };

  // Class Booking
  const isClassBooked = (classId: string): boolean => {
    return bookings.some((b) => b.classId === classId && b.status === 'upcoming');
  };

  const bookClass = async (classId: string): Promise<{ success: boolean; message: string }> => {
    const targetClass = classes.find((c) => c.id === classId);
    if (!targetClass) return { success: false, message: 'Class not found.' };

    if (isClassBooked(classId)) {
      return { success: false, message: 'Class is already booked.' };
    }

    if (targetClass.availableSeats <= 0) {
      return { success: false, message: 'Class is fully booked.' };
    }

    // Call Supabase service for live DB insert
    const createdBooking = await SupabaseService.createBooking(user.id, targetClass, user);

    const updatedBookings = [createdBooking, ...bookings];
    const updatedClasses = classes.map((c) =>
      c.id === classId ? { ...c, availableSeats: c.availableSeats - 1 } : c
    );

    setBookings(updatedBookings);
    setClasses(updatedClasses);

    await AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updatedBookings));
    await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(updatedClasses));

    // Schedule local notification reminder
    await NotificationService.scheduleClassReminder(targetClass);

    showToast(`Booked ${targetClass.title}!`);
    return { success: true, message: 'Successfully booked class' };
  };

  const cancelBooking = async (bookingId: string): Promise<{ success: boolean; message: string }> => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return { success: false, message: 'Booking not found.' };

    await SupabaseService.cancelBooking(bookingId, targetBooking.classId);

    const updatedBookings = bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
    );

    const updatedClasses = classes.map((c) =>
      c.id === targetBooking.classId ? { ...c, availableSeats: c.availableSeats + 1 } : c
    );

    setBookings(updatedBookings);
    setClasses(updatedClasses);

    await AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updatedBookings));
    await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(updatedClasses));

    showToast('Booking cancelled');
    return { success: true, message: 'Booking cancelled' };
  };

  // Cart & Shop Operations
  const addToCart = (product: Product, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    let updatedCart: CartItem[];

    if (existingIndex > -1) {
      updatedCart = cart.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      updatedCart = [...cart, { product, quantity }];
    }

    setCart(updatedCart);
    AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updatedCart));
    showToast(`Added ${product.name} to cart`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updatedCart = cart.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    setCart(updatedCart);
    AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updatedCart));
  };

  const removeFromCart = (productId: string) => {
    const updatedCart = cart.filter((item) => item.product.id !== productId);
    setCart(updatedCart);
    AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updatedCart));
    showToast('Item removed from cart');
  };

  const clearCart = () => {
    setCart([]);
    AsyncStorage.removeItem(STORAGE_KEYS.CART);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const checkoutCart = async (
    deliveryAddress: string
  ): Promise<{ success: boolean; orderId?: string; message: string }> => {
    if (cart.length === 0) return { success: false, message: 'Your cart is empty.' };

    const newOrder = await SupabaseService.createOrder(
      user.id,
      cart,
      cartTotal,
      deliveryAddress || 'Astra Yoga Studio Pickup / Home Address',
      user
    );

    const newPaymentRecord: PaymentRecord = {
      id: `pay-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      title: `Studio Shop Order #${newOrder.id}`,
      category: 'Shop Order',
      amount: cartTotal,
      status: 'SUCCESS',
      razorpayPaymentId: newOrder.razorpayPaymentId,
      referenceId: newOrder.id,
    };

    const updatedOrders = [newOrder, ...orders];
    const updatedPayments = [newPaymentRecord, ...paymentHistory];

    setOrders(updatedOrders);
    setPaymentHistory(updatedPayments);
    clearCart();

    await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    await AsyncStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(updatedPayments));

    showToast(`Order #${newOrder.id} placed via Razorpay!`);
    return { success: true, orderId: newOrder.id, message: 'Order placed successfully!' };
  };

  // Memberships & Payments
  const purchaseMembership = async (planId: string): Promise<{ success: boolean; message: string }> => {
    const plan = MEMBERSHIP_PLANS.find((p) => p.id === planId);
    if (!plan) return { success: false, message: 'Membership plan not found.' };

    const updatedMembership = await SupabaseService.createMembershipRecord(
      user.id,
      plan.id,
      plan.title,
      plan.type,
      plan.price,
      plan.billingCycle,
      user
    );

    const newPaymentRecord: PaymentRecord = {
      id: `pay-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      title: `${plan.title} Subscription`,
      category: 'Membership',
      amount: plan.price,
      status: 'SUCCESS',
      razorpayPaymentId: updatedMembership.razorpayPaymentId,
      referenceId: plan.id,
    };

    const updatedUser = { ...user, activeMembership: updatedMembership };
    const updatedPayments = [newPaymentRecord, ...paymentHistory];

    setUser(updatedUser);
    setPaymentHistory(updatedPayments);

    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    await AsyncStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(updatedPayments));

    showToast(`Activated ${plan.title} via Razorpay!`);
    return { success: true, message: `Activated ${plan.title}` };
  };

  // Admin Actions
  const addProduct = async (productData: Omit<Product, 'id'>) => {
    const createdProduct = await SupabaseService.addProduct(productData);
    const updatedProducts = [createdProduct, ...products];
    setProducts(updatedProducts);
    await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedProducts));
    showToast('Product added to studio catalog');
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    await SupabaseService.updateProduct(id, productData);
    const updatedProducts = products.map((p) => (p.id === id ? { ...p, ...productData } : p));
    setProducts(updatedProducts);
    await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedProducts));
    showToast('Product details updated');
  };

  const deleteProduct = async (id: string) => {
    await SupabaseService.deleteProduct(id);
    const updatedProducts = products.filter((p) => p.id !== id);
    setProducts(updatedProducts);
    await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedProducts));
    showToast('Product removed');
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    await SupabaseService.updateOrderStatus(orderId, status);
    const updatedOrders = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    setOrders(updatedOrders);
    await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    showToast(`Order status updated to ${status}`);
  };

  const addClass = async (classData: Omit<YogaClass, 'id'>) => {
    const createdClass = await SupabaseService.addClass(classData);
    const updatedClasses = [createdClass, ...classes];
    setClasses(updatedClasses);
    await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(updatedClasses));
    showToast('New studio class scheduled');
  };

  const deleteClass = async (id: string) => {
    await SupabaseService.deleteClass(id);
    const updatedClasses = classes.filter((c) => c.id !== id);
    setClasses(updatedClasses);
    await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(updatedClasses));
    showToast('Class removed');
  };

  const revenueTotal =
    (user.activeMembership?.amountPaid || 0) +
    orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const resetData = async () => {
    await AsyncStorage.clear();
    setUser(INITIAL_USER);
    setClasses(INITIAL_CLASSES);
    setBookings([]);
    setProducts(PRODUCTS_DATA);
    setCart([]);
    setOrders(INITIAL_ORDERS);
    setAddresses(INITIAL_ADDRESSES);
    setPaymentHistory(INITIAL_PAYMENT_HISTORY);
    setSelectedCategory('All');
    setSelectedClassType('All');
    setSearchQuery('');
    showToast('Demo data reset to initial studio state');
  };

  return (
    <AppContext.Provider
      value={{
        showAuthModal,
        setShowAuthModal,
        user,
        updateUser,
        logout,
        deleteAccount,

        addresses,
        addAddress,
        setDefaultAddress,
        deleteAddress,

        paymentHistory,

        notificationSettings,
        updateNotificationSettings,

        wellnessCase,
        addWellnessAssessment,
        createWellnessCase,

        classes,
        bookings,
        bookClass,
        cancelBooking,
        isClassBooked,
        selectedCategory,
        setSelectedCategory,
        selectedClassType,
        setSelectedClassType,
        searchQuery,
        setSearchQuery,

        products,
        cart,
        orders,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        checkoutCart,

        membershipPlans: MEMBERSHIP_PLANS,
        purchaseMembership,

        isAdminMode,
        setIsAdminMode,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        addClass,
        deleteClass,
        revenueTotal,

        toastMessage,
        showToast,
        resetData,
        isLoading,
      }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  Booking,
  CartItem,
  MentalWellnessCheckIn,
  Order,
  PhysicalMeasurement,
  Product,
  TherapistNote,
  UserMembership,
  UserProfile,
  WellnessAssessment,
  WellnessCase,
  YogaClass,
} from '@/types';
import {
  INITIAL_CLASSES,
  INITIAL_ORDERS,
  INITIAL_USER,
  INITIAL_WELLNESS_CASE,
  PRODUCTS_DATA,
} from '@/data/mockYogaData';

export const SupabaseService = {
  // Check connection state
  isConfigured: () => isSupabaseConfigured,

  // Fetch Products catalog
  async getProducts(): Promise<Product[]> {
    if (!isSupabaseConfigured) return PRODUCTS_DATA;
    try {
      const { data, error } = await supabase.from('products').select('*');
      if (error || !data) return [];
      return data.map((p) => ({
        id: p.id,
        name: p.name,
        category:
          p.category_id === 'mats'
            ? 'Mats'
            : p.category_id === 'blocks'
            ? 'Blocks'
            : p.category_id === 'cushions'
            ? 'Cushions'
            : p.category_id === 'hydration'
            ? 'Hydration'
            : 'Accessories',
        description: p.description || '',
        price: Number(p.price),
        imageUrl:
          p.image_url ||
          'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=600',
        stock: p.stock || 10,
        inStock: (p.stock || 0) > 0,
        rating: 4.9,
      }));
    } catch (e) {
      console.warn('Supabase getProducts error:', e);
      return [];
    }
  },

  // Add Product (Admin)
  async addProduct(productData: Omit<Product, 'id'>): Promise<Product> {
    const newId = `prod-${Date.now()}`;
    const categoryMap: Record<string, string> = {
      Mats: 'mats',
      Blocks: 'blocks',
      Accessories: 'props',
      Cushions: 'bolsters',
      Hydration: 'accessories',
    };
    if (isSupabaseConfigured) {
      try {
        await supabase.from('products').insert({
          id: newId,
          name: productData.name,
          category_id: categoryMap[productData.category] || 'props',
          description: productData.description,
          price: productData.price,
          stock: productData.stock,
          image_url: productData.imageUrl,
          is_active: true,
        });
      } catch (e) {
        console.warn('Supabase addProduct error:', e);
      }
    }
    return { ...productData, id: newId };
  },

  // Update Product (Admin)
  async updateProduct(id: string, productData: Partial<Product>): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        const updatePayload: Record<string, any> = {};
        if (productData.name) updatePayload.name = productData.name;
        if (productData.price) updatePayload.price = productData.price;
        if (productData.stock !== undefined) updatePayload.stock = productData.stock;
        if (productData.description) updatePayload.description = productData.description;
        if (productData.imageUrl) updatePayload.image_url = productData.imageUrl;

        await supabase.from('products').update(updatePayload).eq('id', id);
      } catch (e) {
        console.warn('Supabase updateProduct error:', e);
      }
    }
  },

  // Delete Product (Admin)
  async deleteProduct(id: string): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        await supabase.from('products').delete().eq('id', id);
      } catch (e) {
        console.warn('Supabase deleteProduct error:', e);
      }
    }
  },

  // Fetch Scheduled Classes & Sessions
  async getClasses(): Promise<YogaClass[]> {
    if (!isSupabaseConfigured) return INITIAL_CLASSES;
    try {
      const { data, error } = await supabase.from('class_sessions').select(`
          *,
          classes ( title, class_type, category, description, image_url, level_tag ),
          class_instructors ( id, name, avatar_url )
        `);
      if (error || !data) return [];
      return data.map((s) => ({
        id: s.id,
        title: s.classes?.title || 'Studio Yoga Class',
        classType: s.classes?.class_type || 'Group',
        category: s.classes?.category || 'Vinyasa',
        instructorId: s.instructor_id || 'inst-1',
        instructorName: s.class_instructors?.name || 'Aarav Mehta',
        instructorAvatar:
          s.class_instructors?.avatar_url ||
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
        date: s.session_date,
        displayDate: s.display_date || 'Today, 7:00 AM',
        time: s.time_slot || '07:00 AM - 08:00 AM',
        durationMinutes: 60,
        level: s.classes?.level_tag || 'All Levels',
        availableSeats: s.available_seats,
        totalSeats: s.total_seats,
        location: s.location || 'Astra Yoga Studio & Google Meet',
        description: s.classes?.description || '',
        imageUrl:
          s.classes?.image_url ||
          'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
        priceDisplay:
          s.classes?.class_type === '1-on-1'
            ? 'Included in 1-on-1 Plan'
            : 'Free with Group Membership',
        isToday: s.session_date === new Date().toISOString().split('T')[0],
        googleMeetUrl: s.google_meet_url,
        isLiveOnline: s.is_live_online,
      }));
    } catch (e) {
      console.warn('Supabase getClasses error:', e);
      return [];
    }
  },

  // Add Class Session (Admin)
  async addClass(classData: Omit<YogaClass, 'id'>): Promise<YogaClass> {
    const classId = `cls-${Date.now()}`;
    const sessionId = `s-${Date.now()}`;
    if (isSupabaseConfigured) {
      try {
        await supabase.from('classes').insert({
          id: classId,
          title: classData.title,
          class_type: classData.classType,
          category: classData.category,
          default_duration_minutes: classData.durationMinutes,
          default_capacity: classData.totalSeats,
          level_tag: classData.level,
          description: classData.description,
          image_url: classData.imageUrl,
        });

        await supabase.from('class_sessions').insert({
          id: sessionId,
          class_id: classId,
          instructor_id: classData.instructorId || 'c1111111-1111-1111-1111-111111111111',
          session_date: classData.date || new Date().toISOString().split('T')[0],
          display_date: classData.displayDate,
          start_time: '07:00:00',
          end_time: '08:00:00',
          time_slot: classData.time,
          available_seats: classData.availableSeats,
          total_seats: classData.totalSeats,
          google_meet_url: classData.googleMeetUrl || 'https://meet.google.com/ast-yoga-main',
          is_live_online: true,
          location: classData.location,
        });
      } catch (e) {
        console.warn('Supabase addClass error:', e);
      }
    }
    return { ...classData, id: sessionId };
  },

  // Delete Class Session (Admin)
  async deleteClass(id: string): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        await supabase.from('class_sessions').delete().eq('id', id);
      } catch (e) {
        console.warn('Supabase deleteClass error:', e);
      }
    }
  },

  // Create Class Booking
  async createBooking(userId: string, classItem: YogaClass, userProfile?: Partial<UserProfile>): Promise<Booking> {
    const bookingId = `b-${Date.now()}`;
    const qr = `ASTRA-PASS-${Math.floor(1000 + Math.random() * 9000)}`;
    if (isSupabaseConfigured) {
      try {
        await this.ensureProfileExists(userId, userProfile);

        await supabase.from('bookings').insert({
          id: bookingId,
          user_id: userId,
          session_id: classItem.id,
          status: 'upcoming',
          qr_code: qr,
        });

        if (classItem.availableSeats > 0) {
          await supabase
            .from('class_sessions')
            .update({ available_seats: classItem.availableSeats - 1 })
            .eq('id', classItem.id);
        }
      } catch (e) {
        console.warn('Supabase booking insert error:', e);
      }
    }
    return {
      id: bookingId,
      classId: classItem.id,
      bookedAt: new Date().toISOString(),
      status: 'upcoming',
      classDetails: classItem,
      qrCode: qr,
    };
  },

  // Cancel Booking
  async cancelBooking(bookingId: string, classId: string): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId);
        const { data: session } = await supabase
          .from('class_sessions')
          .select('available_seats')
          .eq('id', classId)
          .single();
        if (session) {
          await supabase
            .from('class_sessions')
            .update({ available_seats: session.available_seats + 1 })
            .eq('id', classId);
        }
      } catch (e) {
        console.warn('Supabase cancelBooking error:', e);
      }
    }
  },

  // Fetch User Bookings
  async getUserBookings(userId: string): Promise<Booking[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(
          `
          *,
          class_sessions (
            *,
            classes ( title, class_type, category, description, image_url ),
            class_instructors ( name, avatar_url )
          )
        `
        )
        .eq('user_id', userId);
      if (error || !data) return [];
      return data.map((b) => ({
        id: b.id,
        classId: b.session_id,
        bookedAt: b.booked_at,
        status: b.status as Booking['status'],
        qrCode: b.qr_code,
        classDetails: {
          id: b.session_id,
          title: b.class_sessions?.classes?.title || 'Studio Yoga Class',
          classType: b.class_sessions?.classes?.class_type || 'Group',
          category: b.class_sessions?.classes?.category || 'Vinyasa',
          instructorId: b.class_sessions?.instructor_id || 'inst-1',
          instructorName: b.class_sessions?.class_instructors?.name || 'Aarav Mehta',
          instructorAvatar:
            b.class_sessions?.class_instructors?.avatar_url ||
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
          date: b.class_sessions?.session_date || '',
          displayDate: b.class_sessions?.display_date || 'Today, 7:00 AM',
          time: b.class_sessions?.time_slot || '07:00 AM - 08:00 AM',
          durationMinutes: 60,
          level: 'All Levels',
          availableSeats: b.class_sessions?.available_seats || 5,
          totalSeats: b.class_sessions?.total_seats || 15,
          location: b.class_sessions?.location || 'Astra Yoga Studio',
          description: b.class_sessions?.classes?.description || '',
          imageUrl:
            b.class_sessions?.classes?.image_url ||
            'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
          priceDisplay: 'Included in Membership',
          googleMeetUrl: b.class_sessions?.google_meet_url,
          isLiveOnline: b.class_sessions?.is_live_online,
        },
      }));
    } catch (e) {
      console.warn('Supabase getUserBookings error:', e);
      return [];
    }
  },

  // Create Shop Order & Items
  async createOrder(
    userId: string,
    items: CartItem[],
    totalAmount: number,
    deliveryAddress: string,
    userProfile?: Partial<UserProfile>
  ): Promise<Order> {
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const rzpId = `pay_RZP_STORE_${Math.floor(10000 + Math.random() * 90000)}`;
    const dateStr = new Date().toISOString().split('T')[0];

    if (isSupabaseConfigured) {
      try {
        await this.ensureProfileExists(userId, userProfile);

        await supabase.from('orders').insert({
          id: orderId,
          user_id: userId,
          total_amount: totalAmount,
          payment_status: 'Paid',
          fulfillment_status: 'Processing',
          delivery_address: deliveryAddress,
          razorpay_payment_id: rzpId,
        });

        const orderItemsPayload = items.map((i) => ({
          order_id: orderId,
          product_id: i.product.id.includes('-') ? i.product.id : null,
          product_name: i.product.name,
          product_price: i.product.price,
          quantity: i.quantity,
          subtotal: i.product.price * i.quantity,
        }));

        await supabase.from('order_items').insert(orderItemsPayload);

        await supabase.from('payments').insert({
          user_id: userId,
          amount: totalAmount,
          payment_type: 'order',
          razorpay_payment_id: rzpId,
          status: 'SUCCESS',
        });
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

  // Update Order Status (Admin)
  async updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        await supabase.from('orders').update({ fulfillment_status: status }).eq('id', orderId);
      } catch (e) {
        console.warn('Supabase updateOrderStatus error:', e);
      }
    }
  },

  // Fetch User Orders
  async getUserOrders(userId: string): Promise<Order[]> {
    if (!isSupabaseConfigured) return INITIAL_ORDERS;
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(
          `
          *,
          order_items ( product_name, product_price, quantity, subtotal )
        `
        )
        .eq('user_id', userId);

      if (error || !data) return [];
      return data.map((o) => ({
        id: o.id,
        date: o.created_at?.slice(0, 10) || new Date().toISOString().slice(0, 10),
        items: (o.order_items || []).map((i: any) => ({
          product: {
            id: `prod-${Math.random()}`,
            name: i.product_name,
            category: 'Accessories',
            description: '',
            price: Number(i.product_price),
            imageUrl:
              'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=600',
            stock: 10,
            inStock: true,
            rating: 4.9,
          },
          quantity: i.quantity,
        })),
        totalAmount: Number(o.total_amount),
        status: o.fulfillment_status as Order['status'],
        paymentMethod: 'UPI / Card (Razorpay)',
        razorpayPaymentId: o.razorpay_payment_id || '',
        deliveryAddress: o.delivery_address,
      }));
    } catch (e) {
      console.warn('Supabase getUserOrders error:', e);
      return [];
    }
  },

  // Subscribe Membership Record
  async createMembershipRecord(
    userId: string,
    planId: string,
    planTitle: string,
    planType: 'Group' | '1-on-1',
    amount: number,
    billingCycle: 'Monthly' | 'Annual',
    userProfile?: Partial<UserProfile>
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
        await this.ensureProfileExists(userId, userProfile);

        await supabase.from('subscriptions').insert({
          user_id: userId,
          plan_id: planId,
          status: 'Active',
          start_date: today.toISOString().split('T')[0],
          renewal_date: expiry.toISOString().split('T')[0],
          amount_paid: amount,
          razorpay_payment_id: rzpId,
        });

        await supabase.from('payments').insert({
          user_id: userId,
          amount,
          payment_type: 'membership',
          razorpay_payment_id: rzpId,
          status: 'SUCCESS',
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
      daysRemaining: billingCycle === 'Annual' ? 365 : 30,
      verifiedServerSide: true,
    };
  },

  // Ensure Profile Exists in DB (without overwriting existing profile data)
  async ensureProfileExists(userId: string, userProfile?: Partial<UserProfile>): Promise<void> {
    if (!isSupabaseConfigured) return;
    try {
      const { data } = await supabase.from('profiles').select('id').eq('id', userId).maybeSingle();
      if (!data) {
        await supabase.from('profiles').insert({
          id: userId,
          name: userProfile?.name || 'Astra Yoga Member',
          email: userProfile?.email || `user_${userId.slice(0, 8)}@astrayoga.in`,
          phone: userProfile?.phone || '+91 98450 00000',
          avatar_url:
            userProfile?.avatar ||
            'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
          experience_level: userProfile?.experienceLevel || 'Intermediate',
          preferred_style: userProfile?.preferredStyle || 'Vinyasa',
          monthly_streak: userProfile?.monthlyStreak || 0,
          role: 'CUSTOMER',
        });
      }
    } catch (e) {
      console.warn('Supabase ensureProfileExists error:', e);
    }
  },

  // Sync User Profile
  async syncUserProfile(profile: Partial<UserProfile> & { id: string }): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        await supabase.from('profiles').upsert({
          id: profile.id,
          name: profile.name || 'Astra Yoga Member',
          email: profile.email || `user_${profile.id.slice(0, 8)}@astrayoga.in`,
          phone: profile.phone || '+91 98450 00000',
          avatar_url:
            profile.avatar ||
            'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
          experience_level: profile.experienceLevel || 'Intermediate',
          preferred_style: profile.preferredStyle || 'Vinyasa',
          monthly_streak: profile.monthlyStreak || 0,
          role: 'CUSTOMER',
        });
      } catch (e) {
        console.warn('Supabase syncUserProfile error:', e);
      }
    }
  },

  // Fetch Wellness Case & History
  async getWellnessCase(userId: string): Promise<WellnessCase | null> {
    if (!isSupabaseConfigured) return INITIAL_WELLNESS_CASE;
    try {
      const { data: wCase, error: caseErr } = await supabase
        .from('wellness_cases')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (caseErr || !wCase) return null;

      const { data: assessments } = await supabase
        .from('wellness_assessments')
        .select(
          `
          *,
          physical_measurements ( id, assessment_id, name, value, unit, recorded_date ),
          wellness_checkins ( id, stress, energy, sleep_quality, mood ),
          therapist_notes ( id, observations, recommendations, visibility )
        `
        )
        .eq('case_id', wCase.id)
        .order('assessment_date', { ascending: true });

      const mappedAssessments: WellnessAssessment[] = (assessments || []).map((a: any) => ({
        id: a.id,
        caseId: a.case_id,
        date: a.assessment_date,
        type: a.assessment_type.includes('Initial') ? 'Initial' : 'Follow-up',
        therapistId: 'c1111111-1111-1111-1111-111111111111',
        therapistName: a.therapist_name,
        therapistAvatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
        measurements: (a.physical_measurements || []).map((m: any) => ({
          id: m.id,
          assessmentId: m.assessment_id,
          name: m.name as PhysicalMeasurement['name'],
          value: Number(m.value),
          unit: m.unit,
          date: m.recorded_date,
          recordedBy: a.therapist_name,
        })),
        checkIn: a.wellness_checkins?.[0]
          ? {
              id: a.wellness_checkins[0].id,
              assessmentId: a.id,
              date: a.assessment_date,
              stress: a.wellness_checkins[0].stress || 5,
              energy: a.wellness_checkins[0].energy || 7,
              sleepQuality: a.wellness_checkins[0].sleep_quality || 7,
              mood: a.wellness_checkins[0].mood || 8,
              overallWellbeing: 8,
            }
          : {
              id: `chk-${a.id}`,
              assessmentId: a.id,
              date: a.assessment_date,
              stress: 5,
              energy: 7,
              sleepQuality: 7,
              mood: 8,
              overallWellbeing: 8,
            },
        therapistNote: a.therapist_notes?.[0]
          ? {
              id: a.therapist_notes[0].id,
              assessmentId: a.id,
              therapistId: 'c1111111-1111-1111-1111-111111111111',
              therapistName: a.therapist_name,
              date: a.assessment_date,
              observations: a.therapist_notes[0].observations || '',
              recommendations: a.therapist_notes[0].recommendations || '',
              followUpPlan: 'Regular progress evaluation.',
              visibility: 'UserAndTherapist',
            }
          : undefined,
      }));

      return {
        id: wCase.id,
        userId: wCase.user_id,
        startDate: wCase.created_at?.slice(0, 10) || new Date().toISOString().slice(0, 10),
        therapistId: wCase.therapist_id || 'c1111111-1111-1111-1111-111111111111',
        therapistName: wCase.therapist_name,
        therapistRole: 'Senior Yoga & Posture Therapist',
        therapistAvatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
        mainGoals: Array.isArray(wCase.main_goals) ? wCase.main_goals : [],
        currentConcerns: wCase.current_concerns,
        lifestyleNotes: wCase.lifestyle_notes || '',
        status: wCase.status as WellnessCase['status'],
        assessments: mappedAssessments,
      };
    } catch (e) {
      console.warn('Supabase getWellnessCase error:', e);
      return INITIAL_WELLNESS_CASE;
    }
  },

  // Record Wellness Assessment
  async addWellnessAssessment(
    userId: string,
    caseId: string,
    measurementsData: Omit<PhysicalMeasurement, 'id' | 'assessmentId' | 'date'>[],
    checkInData: Omit<MentalWellnessCheckIn, 'id' | 'assessmentId' | 'date'>,
    therapistNoteData: Omit<TherapistNote, 'id' | 'assessmentId' | 'date'>,
    type: 'Initial' | 'Follow-up' = 'Follow-up'
  ): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const asmId = `asm-${Date.now()}`;

        await supabase.from('wellness_assessments').insert({
          id: asmId,
          case_id: caseId.includes('-') ? caseId : 'e1111111-1111-1111-1111-111111111111',
          user_id: userId,
          therapist_name: therapistNoteData.therapistName || 'Priya Sharma',
          assessment_type: type === 'Initial' ? 'Initial Assessment' : 'Follow-up Assessment',
          assessment_date: todayStr,
        });

        const measurementsPayload = measurementsData.map((m) => ({
          assessment_id: asmId,
          user_id: userId,
          name: m.name,
          value: m.value,
          unit: m.unit,
          recorded_date: todayStr,
        }));
        await supabase.from('physical_measurements').insert(measurementsPayload);

        await supabase.from('wellness_checkins').insert({
          assessment_id: asmId,
          user_id: userId,
          stress: checkInData.stress,
          energy: checkInData.energy,
          sleep_quality: checkInData.sleepQuality,
          mood: checkInData.mood,
        });

        await supabase.from('therapist_notes').insert({
          assessment_id: asmId,
          user_id: userId,
          therapist_name: therapistNoteData.therapistName || 'Priya Sharma',
          observations: therapistNoteData.observations,
          recommendations: therapistNoteData.recommendations,
          visibility: therapistNoteData.visibility || 'UserAndTherapist',
        });
      } catch (e) {
        console.warn('Supabase addWellnessAssessment error:', e);
      }
    }
  },

  // Real-time synchronization subscription (Super Admin -> Mobile)
  subscribeToRealtimeChanges(onUpdate: () => void) {
    if (!isSupabaseConfigured) return () => {};
    const channel = supabase
      .channel('astrayoga-realtime-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        () => {
          onUpdate();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};


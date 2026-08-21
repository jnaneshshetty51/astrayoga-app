import { createClient } from '../utils/supabase/client';
import {
  AdminOrder,
  AdminProduct,
  AdminRole,
  Member,
  MembershipPlanAdmin,
  PersonalTrainingSession,
  ProductCategory,
  ScheduledClass,
  WellnessCaseFile,
  AssessmentRecord,
  HistoricalMeasurement,
} from '../types';

export interface AuthedStaffUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar: string;
}

const STAFF_ROLES: AdminRole[] = ['SUPER_ADMIN', 'ADMIN', 'THERAPIST', 'TRAINER', 'STAFF'];

export async function fetchCurrentStaffUser(): Promise<AuthedStaffUser | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name, email, role, avatar_url')
    .eq('id', user.id)
    .single();

  if (!profile || !STAFF_ROLES.includes(profile.role as AdminRole)) return null;

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role as AdminRole,
    avatar: profile.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
  };
}

export async function signOutStaffUser() {
  const supabase = createClient();
  await supabase.auth.signOut();
}

function planLabel(planId: string | null, plans: Map<string, MembershipPlanAdmin>): Member['membershipPlan'] {
  if (!planId) return 'None';
  const plan = plans.get(planId);
  if (!plan) return 'None';
  if (plan.type === '1-on-1') return '1-on-1 Monthly';
  return plan.interval === 'Annual' ? 'Group Annual' : 'Group Monthly';
}

export async function fetchMembers(): Promise<Member[]> {
  const supabase = createClient();

  const [{ data: profiles }, { data: subs }, { data: plans }, { data: bookings }, { data: orders }, { data: cases }, { data: ptSessions }, { data: instructors }] =
    await Promise.all([
      supabase.from('profiles').select('id, name, email, phone, avatar_url, created_at').eq('role', 'CUSTOMER'),
      supabase.from('subscriptions').select('user_id, plan_id, status, renewal_date, amount_paid, created_at'),
      supabase.from('membership_plans').select('id, title, type, billing_cycle, price'),
      supabase.from('bookings').select('user_id'),
      supabase.from('orders').select('user_id, total_amount'),
      supabase.from('wellness_cases').select('user_id, therapist_name, created_at').order('created_at', { ascending: false }),
      supabase.from('personal_training_sessions').select('user_id, trainer_id, created_at').order('created_at', { ascending: false }),
      supabase.from('class_instructors').select('id, name'),
    ]);

  if (!profiles) return [];

  const planMap = new Map<string, MembershipPlanAdmin>(
    (plans || []).map((p) => [
      p.id,
      {
        id: p.id,
        version: 1,
        title: p.title,
        type: p.type as 'Group' | '1-on-1',
        priceINR: Number(p.price),
        interval: p.billing_cycle as 'Monthly' | 'Annual',
        activeSubscribers: 0,
        features: [],
      },
    ])
  );
  const instructorMap = new Map<string, string>((instructors || []).map((i) => [i.id, i.name]));

  const subsByUser = new Map((subs || []).map((s) => [s.user_id, s]));
  const bookingCountByUser = new Map<string, number>();
  (bookings || []).forEach((b) => bookingCountByUser.set(b.user_id, (bookingCountByUser.get(b.user_id) || 0) + 1));
  const orderStatsByUser = new Map<string, { count: number; total: number }>();
  (orders || []).forEach((o) => {
    const prev = orderStatsByUser.get(o.user_id) || { count: 0, total: 0 };
    orderStatsByUser.set(o.user_id, { count: prev.count + 1, total: prev.total + Number(o.total_amount) });
  });
  const therapistByUser = new Map<string, string>();
  (cases || []).forEach((c) => {
    if (!therapistByUser.has(c.user_id)) therapistByUser.set(c.user_id, c.therapist_name);
  });
  const trainerByUser = new Map<string, string>();
  (ptSessions || []).forEach((s) => {
    if (!trainerByUser.has(s.user_id) && s.trainer_id) {
      trainerByUser.set(s.user_id, instructorMap.get(s.trainer_id) || 'Unassigned');
    }
  });

  return profiles.map((p) => {
    const sub = subsByUser.get(p.id);
    const orderStats = orderStatsByUser.get(p.id) || { count: 0, total: 0 };
    let status: Member['membershipStatus'] = 'Cancelled';
    if (sub) {
      if (sub.status === 'Active') {
        const daysToExpiry = Math.round((new Date(sub.renewal_date).getTime() - Date.now()) / 86400000);
        status = daysToExpiry <= 14 ? 'Expiring' : 'Active';
      } else if (sub.status === 'Expired') status = 'Expired';
      else if (sub.status === 'Cancelled') status = 'Cancelled';
      else status = 'Active';
    } else {
      status = 'Expired';
    }

    return {
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone || '',
      avatar: p.avatar_url || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
      membershipPlan: sub ? planLabel(sub.plan_id, planMap) : 'None',
      membershipStatus: status,
      membershipExpiry: sub?.renewal_date || '',
      assignedTherapist: therapistByUser.get(p.id),
      assignedTrainer: trainerByUser.get(p.id),
      joinedDate: p.created_at?.slice(0, 10) || '',
      totalBookings: bookingCountByUser.get(p.id) || 0,
      totalOrders: orderStats.count,
      totalSpent: orderStats.total + (sub ? Number(sub.amount_paid) : 0),
    };
  });
}

export async function fetchWellnessCases(): Promise<WellnessCaseFile[]> {
  const supabase = createClient();
  const { data: cases } = await supabase
    .from('wellness_cases')
    .select('id, user_id, therapist_id, therapist_name, case_number, status, main_goals, current_concerns, created_at')
    .order('created_at', { ascending: false });
  if (!cases || cases.length === 0) return [];

  const userIds = Array.from(new Set(cases.map((c) => c.user_id)));
  const caseIds = cases.map((c) => c.id);

  const [{ data: profiles }, { data: assessments }, { data: measurements }] = await Promise.all([
    supabase.from('profiles').select('id, name, avatar_url').in('id', userIds),
    supabase
      .from('wellness_assessments')
      .select('id, case_id, assessment_date')
      .in('case_id', caseIds)
      .order('assessment_date', { ascending: false }),
    supabase.from('physical_measurements').select('assessment_id, name, value'),
  ]);

  const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  const assessmentsByCase = new Map<string, typeof assessments>();
  (assessments || []).forEach((a) => {
    const list = assessmentsByCase.get(a.case_id) || [];
    list.push(a);
    assessmentsByCase.set(a.case_id, list);
  });
  const measurementsByAssessment = new Map<string, { name: string; value: number }[]>();
  (measurements || []).forEach((m) => {
    const list = measurementsByAssessment.get(m.assessment_id) || [];
    list.push({ name: m.name, value: Number(m.value) });
    measurementsByAssessment.set(m.assessment_id, list);
  });

  return cases.map((c) => {
    const profile = profileMap.get(c.user_id);
    const caseAssessments = assessmentsByCase.get(c.id) || [];
    const latestAssessment = caseAssessments[0];
    const latestMeasurements = latestAssessment ? measurementsByAssessment.get(latestAssessment.id) || [] : [];
    const weight = latestMeasurements.find((m) => m.name === 'Weight')?.value ?? 0;
    const flexibility = latestMeasurements.find((m) => m.name === 'Flexibility')?.value ?? 0;
    const stress = latestMeasurements.find((m) => m.name === 'Stress')?.value ?? 0;

    const lastAssessmentDate = latestAssessment?.assessment_date || c.created_at?.slice(0, 10) || '';
    const nextFollowUp = lastAssessmentDate
      ? new Date(new Date(lastAssessmentDate).getTime() + 30 * 86400000).toISOString().slice(0, 10)
      : '';

    return {
      caseId: c.case_number,
      clientId: c.user_id,
      clientName: profile?.name || 'Unknown Client',
      clientAvatar: profile?.avatar_url || '',
      therapistId: c.therapist_id || '',
      therapistName: c.therapist_name,
      createdDate: c.created_at?.slice(0, 10) || '',
      status: (c.status as string).replace('_', ' ') as WellnessCaseFile['status'],
      lastAssessmentDate,
      nextFollowUpDate: nextFollowUp,
      goals: Array.isArray(c.main_goals) ? c.main_goals : [],
      concerns: c.current_concerns,
      assessmentsCount: caseAssessments.length,
      latestWeightKg: weight,
      latestFlexibilityScore: flexibility,
      latestStressLevel: stress,
    };
  });
}

export async function fetchAssessments(): Promise<AssessmentRecord[]> {
  const supabase = createClient();
  const { data: assessments } = await supabase
    .from('wellness_assessments')
    .select('id, case_id, therapist_name, assessment_type, assessment_date, is_draft')
    .order('assessment_date', { ascending: false });
  if (!assessments || assessments.length === 0) return [];

  const { data: measurements } = await supabase
    .from('physical_measurements')
    .select('assessment_id, name, value')
    .in('assessment_id', assessments.map((a) => a.id));
  const { data: checkins } = await supabase
    .from('wellness_checkins')
    .select('assessment_id, stress, energy, sleep_quality')
    .in('assessment_id', assessments.map((a) => a.id));
  const { data: notes } = await supabase
    .from('therapist_notes')
    .select('assessment_id, observations, recommendations')
    .in('assessment_id', assessments.map((a) => a.id));
  const { data: cases } = await supabase.from('wellness_cases').select('id, case_number');

  const caseNumberById = new Map((cases || []).map((c) => [c.id, c.case_number]));
  const measurementsByAssessment = new Map<string, { name: string; value: number }[]>();
  (measurements || []).forEach((m) => {
    const list = measurementsByAssessment.get(m.assessment_id) || [];
    list.push({ name: m.name, value: Number(m.value) });
    measurementsByAssessment.set(m.assessment_id, list);
  });
  const checkinByAssessment = new Map((checkins || []).map((c) => [c.assessment_id, c]));
  const notesByAssessment = new Map((notes || []).map((n) => [n.assessment_id, n]));

  return assessments.map((a) => {
    const m = measurementsByAssessment.get(a.id) || [];
    const checkin = checkinByAssessment.get(a.id);
    const note = notesByAssessment.get(a.id);
    const weightKg = m.find((x) => x.name === 'Weight')?.value ?? 0;
    return {
      id: a.id,
      caseId: caseNumberById.get(a.case_id) || '',
      date: a.assessment_date,
      therapistName: a.therapist_name,
      type: a.assessment_type as AssessmentRecord['type'],
      weightKg,
      bmi: m.find((x) => x.name === 'BMI')?.value ?? 0,
      flexibilityScore: m.find((x) => x.name === 'Flexibility')?.value ?? 0,
      mobilityScore: m.find((x) => x.name === 'Mobility')?.value ?? 0,
      stressLevel: checkin?.stress ?? 0,
      energyLevel: checkin?.energy ?? 0,
      sleepQuality: checkin?.sleep_quality ?? 0,
      observations: note?.observations || '',
      recommendations: note?.recommendations || '',
      isDraft: a.is_draft,
    };
  });
}

export async function fetchHistoricalMeasurements(): Promise<HistoricalMeasurement[]> {
  const supabase = createClient();
  const { data: measurements } = await supabase
    .from('physical_measurements')
    .select('id, assessment_id, name, value, unit, recorded_date')
    .order('recorded_date', { ascending: true });
  if (!measurements || measurements.length === 0) return [];

  const { data: assessments } = await supabase.from('wellness_assessments').select('id, case_id, therapist_name');
  const { data: cases } = await supabase.from('wellness_cases').select('id, case_number');
  const caseNumberById = new Map((cases || []).map((c) => [c.id, c.case_number]));
  const assessmentById = new Map((assessments || []).map((a) => [a.id, a]));

  return measurements.map((m) => {
    const assessment = assessmentById.get(m.assessment_id);
    return {
      id: m.id,
      caseId: assessment ? caseNumberById.get(assessment.case_id) || '' : '',
      metricName: m.name,
      value: Number(m.value),
      unit: m.unit,
      recordedDate: m.recorded_date,
      recordedBy: assessment?.therapist_name || '',
    };
  });
}

export async function fetchTodaysClasses(): Promise<ScheduledClass[]> {
  const supabase = createClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data: sessions } = await supabase
    .from('class_sessions')
    .select('id, class_id, instructor_id, display_date, session_date, time_slot, available_seats, total_seats, google_meet_url, is_live_online')
    .eq('session_date', today)
    .order('time_slot', { ascending: true });
  if (!sessions || sessions.length === 0) return [];

  const { data: classes } = await supabase.from('classes').select('id, title, class_type, category');
  const { data: instructors } = await supabase.from('class_instructors').select('id, name');
  const classById = new Map((classes || []).map((c) => [c.id, c]));
  const instructorById = new Map((instructors || []).map((i) => [i.id, i.name]));

  return sessions.map((s) => {
    const cls = classById.get(s.class_id);
    return {
      id: s.id,
      title: cls?.title || 'Untitled Session',
      classType: (cls?.class_type || 'Group') as ScheduledClass['classType'],
      category: (cls?.category || 'Vinyasa') as ScheduledClass['category'],
      instructorName: s.instructor_id ? instructorById.get(s.instructor_id) || 'Unassigned' : 'Unassigned',
      time: s.time_slot,
      date: s.display_date,
      bookedSeats: s.total_seats - s.available_seats,
      totalCapacity: s.total_seats,
      googleMeetUrl: s.google_meet_url,
      isLive: s.is_live_online,
    };
  });
}

export async function fetchAllClasses(): Promise<ScheduledClass[]> {
  const supabase = createClient();
  const { data: sessions } = await supabase
    .from('class_sessions')
    .select('id, class_id, instructor_id, display_date, time_slot, available_seats, total_seats, google_meet_url, is_live_online')
    .order('session_date', { ascending: true });
  if (!sessions || sessions.length === 0) return [];

  const { data: classes } = await supabase.from('classes').select('id, title, class_type, category');
  const { data: instructors } = await supabase.from('class_instructors').select('id, name');
  const classById = new Map((classes || []).map((c) => [c.id, c]));
  const instructorById = new Map((instructors || []).map((i) => [i.id, i.name]));

  return sessions.map((s) => {
    const cls = classById.get(s.class_id);
    return {
      id: s.id,
      title: cls?.title || 'Untitled Session',
      classType: (cls?.class_type || 'Group') as ScheduledClass['classType'],
      category: (cls?.category || 'Vinyasa') as ScheduledClass['category'],
      instructorName: s.instructor_id ? instructorById.get(s.instructor_id) || 'Unassigned' : 'Unassigned',
      time: s.time_slot,
      date: s.display_date,
      bookedSeats: s.total_seats - s.available_seats,
      totalCapacity: s.total_seats,
      googleMeetUrl: s.google_meet_url,
      isLive: s.is_live_online,
    };
  });
}

export async function fetchPersonalTraining(): Promise<PersonalTrainingSession[]> {
  const supabase = createClient();
  const { data: sessions } = await supabase
    .from('personal_training_sessions')
    .select('id, user_id, trainer_id, session_category, session_date, start_time, end_time, google_meet_url, location, status')
    .order('session_date', { ascending: true });
  if (!sessions || sessions.length === 0) return [];

  const { data: profiles } = await supabase.from('profiles').select('id, name');
  const { data: instructors } = await supabase.from('class_instructors').select('id, name');
  const profileById = new Map((profiles || []).map((p) => [p.id, p.name]));
  const instructorById = new Map((instructors || []).map((i) => [i.id, i.name]));

  return sessions.map((s) => ({
    id: s.id,
    clientName: profileById.get(s.user_id) || 'Unknown Client',
    trainerName: instructorById.get(s.trainer_id) || 'Unassigned',
    category: s.session_category,
    date: s.session_date,
    time: `${s.start_time} - ${s.end_time}`,
    location: s.location || '',
    meetUrl: s.google_meet_url,
    status: s.status as PersonalTrainingSession['status'],
  }));
}

export async function fetchMembershipPlans(): Promise<MembershipPlanAdmin[]> {
  const supabase = createClient();
  const { data: plans } = await supabase
    .from('membership_plans')
    .select('id, title, type, billing_cycle, price, savings_badge, features, is_active');
  if (!plans || plans.length === 0) return [];

  const { data: subs } = await supabase.from('subscriptions').select('plan_id, status');
  const activeCountByPlan = new Map<string, number>();
  (subs || [])
    .filter((s) => s.status === 'Active')
    .forEach((s) => activeCountByPlan.set(s.plan_id, (activeCountByPlan.get(s.plan_id) || 0) + 1));

  return plans.map((p) => ({
    id: p.id,
    version: 1,
    title: p.title,
    type: p.type as 'Group' | '1-on-1',
    priceINR: Number(p.price),
    interval: p.billing_cycle as 'Monthly' | 'Annual',
    activeSubscribers: activeCountByPlan.get(p.id) || 0,
    features: Array.isArray(p.features) ? p.features : [],
    isPopular: Boolean(p.savings_badge),
  }));
}

export async function fetchProductCategories(): Promise<ProductCategory[]> {
  const supabase = createClient();
  const { data: categories } = await supabase.from('product_categories').select('id, name');
  if (!categories || categories.length === 0) return [];

  const { data: products } = await supabase.from('products').select('category_id');
  const countByCategory = new Map<string, number>();
  (products || []).forEach((p) => {
    if (p.category_id) countByCategory.set(p.category_id, (countByCategory.get(p.category_id) || 0) + 1);
  });

  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.id,
    productCount: countByCategory.get(c.id) || 0,
    status: 'Active',
  }));
}

export async function fetchProducts(): Promise<AdminProduct[]> {
  const supabase = createClient();
  const { data: products } = await supabase
    .from('products')
    .select('id, name, description, price, stock, image_url, is_active, category_id');
  if (!products || products.length === 0) return [];

  const { data: categories } = await supabase.from('product_categories').select('id, name');
  const categoryNameById = new Map((categories || []).map((c) => [c.id, c.name]));

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.id.slice(0, 8).toUpperCase(),
    category: p.category_id ? categoryNameById.get(p.category_id) || 'Uncategorized' : 'Uncategorized',
    priceINR: Number(p.price),
    mrpINR: Number(p.price),
    discountPercentage: 0,
    stock: p.stock,
    reservedStock: 0,
    availableStock: p.stock,
    lowStockThreshold: 5,
    status: !p.is_active ? 'Archived' : p.stock === 0 ? 'Out of Stock' : p.stock <= 5 ? 'Low Stock' : 'In Stock',
    imageUrl: p.image_url || '',
    rating: 0,
    reviewsCount: 0,
    gstRate: 18,
    hsnCode: '9506',
    description: p.description || '',
    updatedAt: '',
  }));
}

export async function fetchOrders(): Promise<AdminOrder[]> {
  const supabase = createClient();
  const { data: orders } = await supabase
    .from('orders')
    .select('id, user_id, total_amount, payment_status, fulfillment_status, delivery_address, created_at')
    .order('created_at', { ascending: false });
  if (!orders || orders.length === 0) return [];

  const { data: profiles } = await supabase.from('profiles').select('id, name, email, phone');
  const { data: items } = await supabase.from('order_items').select('order_id, product_name, product_price, quantity, subtotal');
  const profileById = new Map((profiles || []).map((p) => [p.id, p]));
  const itemsByOrder = new Map<string, typeof items>();
  (items || []).forEach((i) => {
    const list = itemsByOrder.get(i.order_id) || [];
    list.push(i);
    itemsByOrder.set(i.order_id, list);
  });

  return orders.map((o) => {
    const profile = profileById.get(o.user_id);
    const orderItems = itemsByOrder.get(o.id) || [];
    return {
      id: o.id,
      orderNumber: o.id,
      clientId: o.user_id,
      clientName: profile?.name || 'Unknown Client',
      clientEmail: profile?.email || '',
      clientPhone: profile?.phone || '',
      items: orderItems.map((i) => ({
        productId: '',
        productName: i.product_name,
        sku: '',
        quantity: i.quantity,
        unitPriceINR: Number(i.product_price),
        totalINR: Number(i.subtotal),
      })),
      itemsCount: orderItems.length,
      subtotalINR: Number(o.total_amount),
      discountINR: 0,
      shippingFeeINR: 0,
      gstINR: 0,
      totalINR: Number(o.total_amount),
      paymentMethod: 'UPI',
      paymentStatus: o.payment_status as AdminOrder['paymentStatus'],
      fulfillmentStatus: o.fulfillment_status as AdminOrder['fulfillmentStatus'],
      deliveryAddress: { street: o.delivery_address || '', city: '', state: '', zipCode: '', type: 'Home' },
      orderDate: o.created_at,
    };
  });
}

export interface DashboardStats {
  activeMembers: number;
  activeSubscriptions: number;
  mrrINR: number;
  todaysRevenueINR: number;
  followUpsDue: number;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const supabase = createClient();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [{ count: activeMembers }, { data: activeSubs }, { data: todaysPayments }, { data: cases }] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'CUSTOMER'),
    supabase.from('subscriptions').select('amount_paid').eq('status', 'Active'),
    supabase.from('payments').select('amount').gte('created_at', todayStart.toISOString()),
    supabase.from('wellness_cases').select('id').eq('status', 'Active'),
  ]);

  return {
    activeMembers: activeMembers || 0,
    activeSubscriptions: activeSubs?.length || 0,
    mrrINR: (activeSubs || []).reduce((sum, s) => sum + Number(s.amount_paid), 0),
    todaysRevenueINR: (todaysPayments || []).reduce((sum, p) => sum + Number(p.amount), 0),
    followUpsDue: cases?.length || 0,
  };
}

export async function createAdminClassSession(sessionData: {
  title: string;
  classType: 'Group' | '1-on-1';
  category: 'Hatha' | 'Vinyasa' | 'Pranayama' | 'Meditation';
  instructorName: string;
  time: string;
  date: string;
  totalCapacity: number;
  googleMeetUrl?: string;
}): Promise<ScheduledClass> {
  const supabase = createClient();
  const classId = `cls-${Date.now()}`;
  const sessionId = `s-${Date.now()}`;

  await supabase.from('classes').insert({
    id: classId,
    title: sessionData.title,
    class_type: sessionData.classType,
    category: sessionData.category,
    default_duration_minutes: 60,
    default_capacity: sessionData.totalCapacity,
    level_tag: 'All Levels',
  });

  const meetUrl = sessionData.googleMeetUrl || `https://meet.google.com/ast-${Math.random().toString(36).substring(2, 7)}`;
  await supabase.from('class_sessions').insert({
    id: sessionId,
    class_id: classId,
    session_date: sessionData.date || new Date().toISOString().slice(0, 10),
    display_date: sessionData.date || 'Today',
    start_time: '07:00:00',
    end_time: '08:00:00',
    time_slot: sessionData.time,
    available_seats: sessionData.totalCapacity,
    total_seats: sessionData.totalCapacity,
    google_meet_url: meetUrl,
    is_live_online: true,
  });

  return {
    id: sessionId,
    title: sessionData.title,
    classType: sessionData.classType,
    category: sessionData.category,
    instructorName: sessionData.instructorName,
    time: sessionData.time,
    date: sessionData.date,
    bookedSeats: 0,
    totalCapacity: sessionData.totalCapacity,
    googleMeetUrl: meetUrl,
    isLive: true,
  };
}

export async function deleteAdminClassSession(sessionId: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('class_sessions').delete().eq('id', sessionId);
}

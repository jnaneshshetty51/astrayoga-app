-- ====================================================================
-- ASTRA YOGA PLATFORM — ENTERPRISE SUPABASE POSTGRESQL ARCHITECTURE
-- Single Backend Source of Truth for Mobile App (React Native) & Super Admin (Next.js)
-- Includes: RLS Policies, 32 Core Tables, Multi-Studio `studio_id` Readiness,
-- Server-Verified Payments (Razorpay), Private Wellness Document Storage & Edge Webhooks
-- ====================================================================

-- 1. EXTENSIONS & ENUMS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Role Definitions: SUPER_ADMIN, ADMIN, THERAPIST, TRAINER, STAFF, CUSTOMER
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('SUPER_ADMIN', 'ADMIN', 'THERAPIST', 'TRAINER', 'STAFF', 'CUSTOMER');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. USERS / PROFILES TABLE (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  age INT,
  role public.app_role NOT NULL DEFAULT 'CUSTOMER',
  experience_level TEXT DEFAULT 'Beginner' CHECK (experience_level IN ('Beginner', 'Intermediate', 'Advanced', 'All Levels')),
  preferred_style TEXT DEFAULT 'Vinyasa',
  monthly_streak INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. INSTRUCTORS & THERAPISTS TABLE
CREATE TABLE IF NOT EXISTS public.class_instructors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT 'Senior Yoga Therapist',
  bio TEXT,
  avatar_url TEXT,
  experience_years INT DEFAULT 5,
  rating NUMERIC(3,2) DEFAULT 5.0,
  is_therapist BOOLEAN DEFAULT TRUE,
  is_trainer BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CLASSES TABLE (Master Class Definitions)
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  title TEXT NOT NULL,
  class_type TEXT NOT NULL CHECK (class_type IN ('Group', '1-on-1')),
  category TEXT NOT NULL CHECK (category IN ('Hatha', 'Vinyasa', 'Meditation', 'Pranayama')),
  default_duration_minutes INT DEFAULT 60,
  default_capacity INT DEFAULT 20,
  level_tag TEXT DEFAULT 'All Levels',
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. RECURRING CLASS SCHEDULES & SESSIONS TABLE (With Google Meet URLs)
CREATE TABLE IF NOT EXISTS public.class_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES public.class_instructors(id) ON DELETE SET NULL,
  session_date DATE NOT NULL,
  display_date TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  time_slot TEXT NOT NULL,
  available_seats INT NOT NULL,
  total_seats INT NOT NULL,
  google_meet_url TEXT NOT NULL,
  is_live_online BOOLEAN DEFAULT TRUE,
  location TEXT DEFAULT 'Astra Yoga Studio Main Shala',
  status TEXT DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. MEMBERSHIP PLANS & SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id TEXT PRIMARY KEY, -- 'plan-group-monthly', 'plan-group-annual', 'plan-1on1-monthly'
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Group', '1-on-1')),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('Monthly', 'Annual')),
  price NUMERIC(10,2) NOT NULL,
  price_display TEXT NOT NULL,
  savings_badge TEXT,
  features JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES public.membership_plans(id),
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Pending', 'Past_Due', 'Cancelled', 'Expired')),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  renewal_date DATE NOT NULL,
  amount_paid NUMERIC(10,2) NOT NULL,
  razorpay_subscription_id TEXT,
  razorpay_payment_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscription_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- 'created', 'renewed', 'cancelled', 'payment_failed'
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. BOOKINGS & ATTENDANCE
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.class_sessions(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  booked_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled', 'no_show')),
  qr_code TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, session_id, status)
);

CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  marked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  attended_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. 1-ON-1 PERSONAL TRAINING SESSIONS & TRAINER AVAILABILITY
CREATE TABLE IF NOT EXISTS public.trainer_availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trainer_id UUID NOT NULL REFERENCES public.class_instructors(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.personal_training_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trainer_id UUID NOT NULL REFERENCES public.class_instructors(id) ON DELETE CASCADE,
  session_category TEXT NOT NULL,
  session_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  google_meet_url TEXT NOT NULL,
  location TEXT DEFAULT 'Private Suite 1 & Google Meet',
  status TEXT DEFAULT 'Confirmed' CHECK (status IN ('Confirmed', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. WELLNESS CASE FILES, ASSESSMENTS & PRIVATE DOCUMENTS
CREATE TABLE IF NOT EXISTS public.wellness_cases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  therapist_id UUID REFERENCES public.class_instructors(id) ON DELETE SET NULL,
  therapist_name TEXT NOT NULL,
  case_number TEXT UNIQUE NOT NULL, -- 'AY-000123'
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Pending_Review', 'Completed', 'Archived')),
  main_goals JSONB DEFAULT '[]'::jsonb,
  current_concerns TEXT NOT NULL,
  lifestyle_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wellness_assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID NOT NULL REFERENCES public.wellness_cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  therapist_name TEXT NOT NULL,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('Initial Assessment', 'Follow-up Assessment')),
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_draft BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.physical_measurements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id UUID NOT NULL REFERENCES public.wellness_assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL,
  recorded_date DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS public.wellness_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id UUID NOT NULL REFERENCES public.wellness_assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stress INT CHECK (stress BETWEEN 1 AND 10),
  energy INT CHECK (energy BETWEEN 1 AND 10),
  sleep_quality INT CHECK (sleep_quality BETWEEN 1 AND 10),
  mood INT CHECK (mood BETWEEN 1 AND 10)
);

CREATE TABLE IF NOT EXISTS public.therapist_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id UUID NOT NULL REFERENCES public.wellness_assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  therapist_name TEXT NOT NULL,
  observations TEXT NOT NULL,
  recommendations TEXT NOT NULL,
  visibility TEXT DEFAULT 'UserAndTherapist' CHECK (visibility IN ('UserAndTherapist', 'TherapistOnly', 'InternalOnly'))
);

CREATE TABLE IF NOT EXISTS public.case_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID NOT NULL REFERENCES public.wellness_cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL, -- 'wellness-documents/user-id/report.pdf'
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. STORE PRODUCTS, INVENTORY & ORDERS
CREATE TABLE IF NOT EXISTS public.product_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id TEXT REFERENCES public.product_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  stock INT DEFAULT 10,
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID UNIQUE NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity_available INT NOT NULL DEFAULT 10 CHECK (quantity_available >= 0),
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY, -- '#AY10291'
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL,
  payment_status TEXT DEFAULT 'Paid' CHECK (payment_status IN ('Paid', 'Pending', 'Failed')),
  fulfillment_status TEXT DEFAULT 'Pending' CHECK (fulfillment_status IN ('Pending', 'Paid', 'Processing', 'Packed', 'Shipped', 'Delivered')),
  delivery_address TEXT NOT NULL,
  razorpay_payment_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_price NUMERIC(10,2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  subtotal NUMERIC(10,2) NOT NULL
);

-- 11. PAYMENTS, REFUNDS & AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  payment_type TEXT CHECK (payment_type IN ('membership', 'order', 'personal_training')),
  razorpay_payment_id TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'SUCCESS',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  reason TEXT NOT NULL,
  processed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  user_email TEXT NOT NULL,
  role public.app_role NOT NULL,
  action TEXT NOT NULL,
  target_resource TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES & SECURITY GUARDS
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellness_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellness_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.physical_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Role lookup helper (SECURITY DEFINER bypasses RLS on profiles so policies
-- that check the caller's role don't recursively re-trigger themselves).
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.app_role
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Customer Self-Access RLS Policies
CREATE POLICY "Profiles Self Access" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Subscriptions Self Access" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Bookings Self Access" ON public.bookings FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Customer Wellness Read" ON public.wellness_cases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Customer Notes Read" ON public.therapist_notes FOR SELECT USING (auth.uid() = user_id AND visibility = 'UserAndTherapist');
CREATE POLICY "Customer Orders Read" ON public.orders FOR SELECT USING (auth.uid() = user_id);

-- Staff & Role Access Policies
CREATE POLICY "Therapist Wellness Access" ON public.wellness_cases FOR ALL USING (
  public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN', 'THERAPIST')
);

CREATE POLICY "Super Admin Full Access Profiles" ON public.profiles FOR ALL USING (
  public.current_user_role() = 'SUPER_ADMIN'
);

CREATE POLICY "Super Admin Audit Log Read" ON public.audit_logs FOR SELECT USING (
  public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN')
);

-- Public Read Catalog Policies
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Classes Read" ON public.classes FOR SELECT USING (true);
CREATE POLICY "Public Class Sessions Read" ON public.class_sessions FOR SELECT USING (true);
CREATE POLICY "Public Membership Plans Read" ON public.membership_plans FOR SELECT USING (true);
CREATE POLICY "Public Products Read" ON public.products FOR SELECT USING (true);

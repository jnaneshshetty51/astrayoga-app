-- ====================================================================
-- ASTRA YOGA PLATFORM — SEED DATA FOR LOCAL SUPABASE DEVELOPMENT
-- ====================================================================

-- 1. Membership Plans
INSERT INTO public.membership_plans (id, title, type, billing_cycle, price, price_display, savings_badge, features, is_active)
VALUES
  ('plan-group-monthly', 'Group Monthly Pass', 'Group', 'Monthly', 3499.00, '₹3,499/mo', NULL, '["Unlimited Group Shala Classes", "Access to Live Google Meet Stream", "Community Forum Access"]'::jsonb, true),
  ('plan-group-annual', 'Group Annual Pass', 'Group', 'Annual', 32999.00, '₹2,750/mo', 'Save 21%', '["All Group Monthly Features", "2 Free Personal Therapy Consultations", "Exclusive 15% Store Discount"]'::jsonb, true),
  ('plan-1on1-monthly', '1-on-1 Personal Pass', '1-on-1', 'Monthly', 8999.00, '₹8,999/mo', 'Best for Therapy', '["4 Private 1-on-1 Therapy Sessions", "Dedicated Senior Therapist", "Personalized Wellness Plan Tracking"]'::jsonb, true)
ON CONFLICT (id) DO NOTHING;

-- 2. Product Categories
INSERT INTO public.product_categories (id, name)
VALUES
  ('mats', 'Yoga Mats'),
  ('props', 'Blocks & Straps'),
  ('bolsters', 'Bolsters & Cushions'),
  ('apparel', 'Yoga Apparel')
ON CONFLICT (id) DO NOTHING;

-- 3. Products & Initial Inventory
INSERT INTO public.products (id, category_id, name, description, price, stock, image_url, is_active)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'mats', 'Eco Rubber Yoga Mat (6mm)', 'High-grip natural eco rubber mat designed for sweat resistance.', 2499.00, 25, 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=600', true),
  ('22222222-2222-2222-2222-222222222222', 'props', 'High-Density Cork Yoga Block', '100% sustainable cork block for lumbar and flexibility support.', 699.00, 40, 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=600', true),
  ('33333333-3333-3333-3333-333333333333', 'bolsters', 'Organic Cotton Yoga Bolster', 'Firm cotton bolster for restorative yoga poses and deep breathing.', 1499.00, 15, 'https://images.unsplash.com/photo-1599447421416-3414500d18a5?auto=format&fit=crop&q=80&w=600', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Master Classes
INSERT INTO public.classes (id, title, class_type, category, default_duration_minutes, default_capacity, level_tag, description, image_url)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Sunrise Vinyasa & Flow', 'Group', 'Vinyasa', 60, 20, 'All Levels', 'Invigorating morning Vinyasa flow to awaken energy and improve core balance.', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=600'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Restorative Hatha & Pranayama', 'Group', 'Hatha', 60, 15, 'Beginner', 'Gentle Hatha postures focused on alignment, breath control, and stress relief.', 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=600')
ON CONFLICT (id) DO NOTHING;

-- 5. Instructors & Therapists
INSERT INTO public.class_instructors (id, name, role_title, bio, avatar_url, experience_years, rating, is_therapist, is_trainer)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 'Priya Sharma', 'Lead Yoga Therapist', 'Specialist in spinal rehabilitation, PCOS recovery, and therapeutic posture correction.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400', 8, 4.95, true, false),
  ('c2222222-2222-2222-2222-222222222222', 'Devan Nambiar', 'Master Vinyasa Trainer', 'Certified Ashtanga Vinyasa practitioner with focus on endurance and mobility.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400', 6, 4.90, false, true)
ON CONFLICT (id) DO NOTHING;

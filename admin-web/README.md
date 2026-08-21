# AstraYoga Studio Admin Dashboard (Next.js + Vercel + Supabase)

This repository subfolder contains the **Next.js Admin Panel** for Astra Yoga Studio owners.

## 🚀 Stack
- **Framework**: Next.js 15 (App Router)
- **Hosting**: Vercel
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth (Admin Role Guard)
- **UI**: Vanilla CSS / CSS Modules / Lucide Icons

## 📂 Features
1. **Revenue Telemetry**: Total Monthly & Annual Studio Revenue from Membership subscriptions + Yoga Store orders.
2. **Product Catalog**: Add/edit/delete Yoga Mats, Blocks, Straps, Bags, Cushions & update inventory stock levels.
3. **Fulfillment Center**: Manage store orders and trigger SMS/Email notifications on status updates (*Processing* -> *Shipped* -> *Delivered*).
4. **Class Scheduling**: Add/edit daily Group & 1-on-1 yoga sessions and assign instructors.
5. **Members Directory**: View active members, renew passes, and monitor attendance bookings.

## ⚡ Deployment to Vercel
```bash
cd admin-web
npx vercel
```
Set Environment Variables in Vercel Dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

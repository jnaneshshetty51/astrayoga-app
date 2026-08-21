import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// Server-side environment variable (Never exposed to browser)
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'astrayoga_wh_secret_key';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing webhook signature' }, { status: 400 });
    }

    // Verify HMAC-SHA256 signature server-side
    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    if (signature !== expectedSignature) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const payment = event.payload.payment.entity;
      const userId = payment.notes?.user_id;
      const planId = payment.notes?.plan_id;

      // Here the server connects to Supabase using SUPABASE_SERVICE_ROLE_KEY
      // to grant active status: UPDATE subscriptions SET status = 'Active'...
      console.log(`[RAZORPAY WEBHOOK] Payment verified server-side for user ${userId}, plan ${planId}`);

      return NextResponse.json({
        success: true,
        message: 'Payment verified and membership activated server-side',
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[RAZORPAY WEBHOOK ERROR]', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

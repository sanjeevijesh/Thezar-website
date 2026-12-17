import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/server/store';
import { isSmsProviderConfigured } from '@/lib/server/sms';

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const razorpayConfigured = Boolean(
    (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID) &&
      process.env.RAZORPAY_KEY_SECRET
  );
  const webhookConfigured = Boolean(process.env.RAZORPAY_WEBHOOK_SECRET);
  const smsConfigured = isSmsProviderConfigured();
  const sessionSecretConfigured = Boolean(
    process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
  );

  const isProd = process.env.NODE_ENV === 'production';
  const healthy = !isProd || (supabaseConfigured && sessionSecretConfigured);

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'configuration_required',
      environment: process.env.NODE_ENV || 'development',
      persistence: supabaseConfigured ? 'supabase_postgresql' : isProd ? 'unconfigured' : 'dev_fixture',
      integrations: {
        supabase: supabaseConfigured,
        razorpayCheckout: razorpayConfigured,
        razorpayWebhook: webhookConfigured,
        smsOtp: smsConfigured,
        sessionSecret: sessionSecretConfigured,
      },
    },
    { status: healthy ? 200 : 503 }
  );
}

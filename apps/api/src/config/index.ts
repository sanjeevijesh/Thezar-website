import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),
  supabase: {
    url: process.env.SUPABASE_URL || 'https://mock.supabase.co',
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY || 'mock-anon-key',
    secretKey: process.env.SUPABASE_SECRET_KEY || 'mock-service-role-key',
  },
  qrSigningSecret: process.env.QR_SIGNING_SECRET || 'thezar_super_secret_signing_key_production_grade',
};


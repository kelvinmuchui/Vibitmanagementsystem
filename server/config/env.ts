import crypto from 'crypto';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

// Never ship a static hardcoded fallback JWT secret in production.
// In development/test, generate a per-process ephemeral CSPRNG secret if JWT_SECRET is omitted.
const rawJwtSecret = (process.env.JWT_SECRET || '').trim();
if (isProd && rawJwtSecret.length < 32) {
  throw new Error(
    'FATAL: JWT_SECRET must be configured with at least 32 characters in production.'
  );
}

const resolvedJwtSecret =
  rawJwtSecret &&
  !rawJwtSecret.includes('vbit_tvet_super_secret') &&
  !rawJwtSecret.includes('MY_')
    ? rawJwtSecret
    : crypto.randomBytes(48).toString('hex');

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  appUrl: process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`,
  corsOrigin: process.env.CORS_ORIGIN || '',
  mongodbUri: process.env.MONGODB_URI || process.env.MONGO_URL || '',
  jwtSecret: resolvedJwtSecret,
  authTokenTtlHours: Math.max(1, Number(process.env.AUTH_TOKEN_TTL_HOURS || 12)),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  mpesa: {
    env: (process.env.MPESA_ENV || 'sandbox') as 'sandbox' | 'production',
    consumerKey: (process.env.MPESA_CONSUMER_KEY || '').trim(),
    consumerSecret: (process.env.MPESA_CONSUMER_SECRET || '').trim(),
    shortcode: (process.env.MPESA_SHORTCODE || '174379').trim(),
    passkey: (process.env.MPESA_PASSKEY || '').trim(),
    callbackUrl: (process.env.MPESA_CALLBACK_URL || '').trim(),
    callbackSecret: (process.env.MPESA_CALLBACK_SECRET || '').trim(),
  },
  africasTalking: {
    env: (process.env.AT_ENV || 'sandbox') as 'sandbox' | 'production',
    username: (process.env.AT_USERNAME || '').trim(),
    apiKey: (process.env.AT_API_KEY || '').trim(),
    senderId: (process.env.AT_SENDER_ID || 'VATC').trim(),
  },
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT || 587),
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: (process.env.SMTP_FROM || 'noreply@vatc.ac.ke').trim(),
  },
  dataDir: path.resolve(process.env.DATA_DIR || process.cwd()),
  uploadDir: path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads')),
};

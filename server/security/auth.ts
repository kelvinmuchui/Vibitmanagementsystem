import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { UserRole } from '../../src/types';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  studentRegNo?: string;
  jti: string;
  iat: number;
  exp: number;
}

const BCRYPT_ROUNDS = 10;

// In-memory revocation list + brute-force lockout & password-reset registries
const revokedTokenIds = new Map<string, number>(); // jti -> exp timestamp (ms)
const failedAttempts = new Map<string, { count: number; lockUntil: number }>();
const passwordResetTokens = new Map<
  string,
  { email: string; expiresAt: number; used: boolean }
>();

export async function hashPassword(plainText: string): Promise<string> {
  if (!plainText || plainText.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }
  return bcrypt.hash(plainText, BCRYPT_ROUNDS);
}

export function hashPasswordSync(plainText: string): string {
  return bcrypt.hashSync(plainText, BCRYPT_ROUNDS);
}

export function isBcryptHash(value: string): boolean {
  return /^\$2[aby]\$\d{2}\$.{53}$/.test(value);
}

export async function verifyPassword(plainText: string, storedHash: string): Promise<boolean> {
  if (!plainText || !storedHash) return false;
  if (isBcryptHash(storedHash)) {
    return bcrypt.compare(plainText, storedHash);
  }
  return false;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  let padded = input.replace(/-/g, '+').replace(/_/g, '/');
  while (padded.length % 4 !== 0) padded += '=';
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signAuthToken(user: {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  studentRegNo?: string;
}): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + env.authTokenTtlHours * 3600;
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadObj: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    studentRegNo: user.studentRegNo,
    jti: crypto.randomUUID(),
    iat: nowSec,
    exp: expSec,
  };
  const payload = base64UrlEncode(JSON.stringify(payloadObj));
  const signingInput = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', env.jwtSecret).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const signingInput = `${header}.${payload}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', env.jwtSecret).update(signingInput).digest()
  );

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(payload)) as AuthTokenPayload;
    if (!parsed.sub || !parsed.role || !parsed.exp || !parsed.jti) return null;
    if (Date.now() >= parsed.exp * 1000) return null;
    if (revokedTokenIds.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function revokeAuthToken(token: string): void {
  const parsed = verifyAuthToken(token);
  if (parsed) {
    revokedTokenIds.set(parsed.jti, parsed.exp * 1000);
  }
  // Prune expired revocations opportunistically
  const now = Date.now();
  for (const [jti, expMs] of revokedTokenIds.entries()) {
    if (expMs <= now) revokedTokenIds.delete(jti);
  }
}

export function checkLoginLockout(key: string): { locked: boolean; retryAfterSeconds: number } {
  const entry = failedAttempts.get(key);
  if (!entry) return { locked: false, retryAfterSeconds: 0 };
  if (entry.lockUntil > Date.now()) {
    return {
      locked: true,
      retryAfterSeconds: Math.ceil((entry.lockUntil - Date.now()) / 1000),
    };
  }
  if (entry.lockUntil && entry.lockUntil <= Date.now()) {
    failedAttempts.delete(key);
  }
  return { locked: false, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string): { locked: boolean; remainingAttempts: number } {
  const MAX_ATTEMPTS = 5;
  const LOCK_MS = 15 * 60 * 1000;
  const current = failedAttempts.get(key) || { count: 0, lockUntil: 0 };
  const nextCount = current.count + 1;
  if (nextCount >= MAX_ATTEMPTS) {
    failedAttempts.set(key, { count: nextCount, lockUntil: Date.now() + LOCK_MS });
    return { locked: true, remainingAttempts: 0 };
  }
  failedAttempts.set(key, { count: nextCount, lockUntil: 0 });
  return { locked: false, remainingAttempts: MAX_ATTEMPTS - nextCount };
}

export function clearLoginFailures(key: string): void {
  failedAttempts.delete(key);
}

export function createPasswordResetToken(email: string): string {
  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  passwordResetTokens.set(tokenHash, {
    email: email.toLowerCase().trim(),
    expiresAt: Date.now() + 15 * 60 * 1000,
    used: false,
  });
  return rawToken;
}

export function consumePasswordResetToken(rawToken: string): string | null {
  const tokenHash = crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
  const record = passwordResetTokens.get(tokenHash);
  if (!record || record.used || record.expiresAt < Date.now()) {
    return null;
  }
  record.used = true;
  passwordResetTokens.set(tokenHash, record);
  return record.email;
}

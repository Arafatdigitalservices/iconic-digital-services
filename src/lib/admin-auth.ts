import crypto from 'crypto';
import { count, eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { adminCredentials } from '../db/schema.ts';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET?.trim() || FALLBACK_SESSION_SECRET;
}

const DEFAULT_FOUNDER_EMAILS = [
  'hossinmdarafat693@gmail.com',
  'arafatahamed10sen@gmail.com',
];

function getEnvAdminEmails(): string[] {
  const envList = (process.env.ADMIN_EMAIL || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_FOUNDER_EMAILS, ...envList]));
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordHash(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface AdminTokenPayload {
  email: string;
  name: string;
  role: 'admin';
  exp: number;
}

export function createAdminSessionToken(email: string, name: string): string {
  const payload: AdminTokenPayload = {
    email: email.toLowerCase(),
    name: name || 'Administrator',
    role: 'admin',
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `adm.${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token: string): AdminTokenPayload | null {
  if (!token.startsWith('adm.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [, encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (!parsed || parsed.role !== 'admin' || !parsed.email || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminAuthStatus(): Promise<{
  needsSetup: boolean;
  envManaged: boolean;
}> {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return { needsSetup: false, envManaged: true };
  }
  const [{ value }] = await db.select({ value: count() }).from(adminCredentials);
  return {
    needsSetup: Number(value) === 0,
    envManaged: false,
  };
}

export async function claimInitialAdmin(input: {
  email: string;
  password: string;
  name: string;
}): Promise<{ token: string; email: string; name: string }> {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    throw new Error('Admin credentials are managed via environment configuration.');
  }

  const [{ value }] = await db.select({ value: count() }).from(adminCredentials);
  if (Number(value) > 0) {
    throw new Error('Admin account has already been claimed. Please sign in.');
  }

  const email = input.email.trim().toLowerCase();
  const name = input.name.trim() || 'Administrator';
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(input.password, salt);

  await db.insert(adminCredentials).values({
    email,
    name,
    passwordHash,
    salt,
  });

  return {
    token: createAdminSessionToken(email, name),
    email,
    name,
  };
}

export async function authenticateWithEmailPassword(
  rawEmail: string,
  password: string
): Promise<{ token: string; email: string; name: string } | null> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || !password) return null;

  // 1. Environment override check (if ADMIN_PASSWORD is configured)
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    const allowedEmails = getEnvAdminEmails();
    const passBuf = Buffer.from(password);
    const envBuf = Buffer.from(envPass);
    if (
      allowedEmails.includes(email) &&
      passBuf.length === envBuf.length &&
      crypto.timingSafeEqual(passBuf, envBuf)
    ) {
      return {
        token: createAdminSessionToken(email, 'Arafat Hossain'),
        email,
        name: 'Arafat Hossain',
      };
    }
  }

  // 2. Database-stored scrypt-hashed admin credentials
  const [cred] = await db
    .select()
    .from(adminCredentials)
    .where(eq(adminCredentials.email, email))
    .limit(1);

  if (!cred) return null;
  if (!verifyPasswordHash(password, cred.salt, cred.passwordHash)) {
    return null;
  }

  return {
    token: createAdminSessionToken(cred.email, cred.name),
    email: cred.email,
    name: cred.name,
  };
}

export async function updateAdminPassword(email: string, newPassword: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(newPassword, salt);

  const [existing] = await db
    .select()
    .from(adminCredentials)
    .where(eq(adminCredentials.email, normalized))
    .limit(1);

  if (existing) {
    await db
      .update(adminCredentials)
      .set({ passwordHash, salt, updatedAt: new Date() })
      .where(eq(adminCredentials.id, existing.id));
  } else {
    await db.insert(adminCredentials).values({
      email: normalized,
      name: 'Administrator',
      passwordHash,
      salt,
    });
  }
}

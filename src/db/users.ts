import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

const DEFAULT_FOUNDER_EMAILS = [
  'hossinmdarafat693@gmail.com',
  'arafatahamed10sen@gmail.com',
];

function getConfiguredAdminEmails(): string[] {
  const envEmails = (process.env.ADMIN_EMAIL || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_FOUNDER_EMAILS, ...envEmails]));
}

export async function getOrCreateUser(uid: string, email: string, name: string = '') {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const adminEmails = getConfiguredAdminEmails();
    const isFounderEmail = adminEmails.includes(normalizedEmail);

    if (existing.length > 0) {
      const user = existing[0];
      const nextRole = isFounderEmail && user.role !== 'admin' ? 'admin' : user.role;
      const updated = await db
        .update(users)
        .set({
          email: normalizedEmail,
          name: name || user.name,
          role: nextRole,
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    // Check if any admin exists yet; if none exists, bootstrap the first signed-in user as admin
    const adminCountResult = await db
      .select({ value: count() })
      .from(users)
      .where(eq(users.role, 'admin'));
    const hasAdmin = Number(adminCountResult[0]?.value ?? 0) > 0;

    const assignedRole = isFounderEmail || !hasAdmin ? 'admin' : 'viewer';

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        name,
        role: assignedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          name,
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database user synchronization failed:', error);
    throw new Error('Failed to verify user account.', { cause: error });
  }
}

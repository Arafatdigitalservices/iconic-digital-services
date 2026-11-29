import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifyAdminSessionToken } from '../lib/admin-auth.ts';
import { getOrCreateUser } from '../db/users.ts';

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUser;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token is missing.' });
  }

  // 1. Server-signed admin email/password session token
  if (token.startsWith('adm.')) {
    const adminPayload = verifyAdminSessionToken(token);
    if (!adminPayload) {
      return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    }
    req.dbUser = {
      id: 0,
      uid: `admin:${adminPayload.email}`,
      email: adminPayload.email,
      name: adminPayload.name,
      role: 'admin',
    };
    return next();
  }

  // 2. Firebase ID token (Google Sign-In)
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    const email = decodedToken.email || '';
    const displayName = typeof decodedToken.name === 'string' ? decodedToken.name : '';
    const dbUser = await getOrCreateUser(decodedToken.uid, email, displayName);
    req.dbUser = dbUser;

    next();
  } catch (error) {
    console.error('Error verifying authentication token:', error);
    return res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.dbUser || req.dbUser.role !== 'admin') {
    return res.status(403).json({
      error: 'Administrator access required. This account does not have admin privileges.',
    });
  }
  next();
};

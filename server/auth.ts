import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getStore, saveStore } from './store.ts';

// Simple in-memory rate limit for auth endpoints
const attemptMap = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 1000 * 60 * 15;

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function recordAuthFailure(ip: string): void {
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearAuthFailures(ip: string): void {
  attemptMap.delete(ip);
}

export function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

export function verifyHash(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyEnvPassword(password: string, envPassword: string): boolean {
  const a = crypto.createHash('sha256').update(password).digest();
  const b = crypto.createHash('sha256').update(envPassword).digest();
  return crypto.timingSafeEqual(a, b);
}

export function getAuthStatus(): { setupRequired: boolean; mode: 'env' | 'claimed' | 'unclaimed' } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return { setupRequired: false, mode: 'env' };
  }
  const store = getStore();
  if (store.adminCredential) {
    return { setupRequired: false, mode: 'claimed' };
  }
  return { setupRequired: true, mode: 'unclaimed' };
}

export function claimInitialAdminPassword(password: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return false;
  }
  const store = getStore();
  if (store.adminCredential) {
    return false;
  }
  const { salt, hash } = hashPassword(password);
  store.adminCredential = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  saveStore(store);
  return true;
}

export function verifyAdminPassword(password: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return verifyEnvPassword(password, envPass);
  }
  const store = getStore();
  if (!store.adminCredential) {
    return false;
  }
  return verifyHash(password, store.adminCredential.salt, store.adminCredential.hash);
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const revokedTokenHashes = new Set<string>();

export function getSigningSecret(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  const store = getStore();
  if (!store.signingSecret || store.signingSecret.length < 32) {
    store.signingSecret = crypto.randomBytes(32).toString('hex');
    saveStore(store);
  }
  return Buffer.from(store.signingSecret, 'hex');
}

function getCredentialFingerprint(): string {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return crypto.createHash('sha256').update(`env:${envPass}`).digest('hex').slice(0, 16);
  }
  const store = getStore();
  if (store.adminCredential) {
    return crypto
      .createHash('sha256')
      .update(`db:${store.adminCredential.hash}`)
      .digest('hex')
      .slice(0, 16);
  }
  return 'none';
}

export function createSession(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const fingerprint = getCredentialFingerprint();
  const payload = `${expiresAt}.${nonce}.${fingerprint}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  const token = `${Buffer.from(payload).toString('base64url')}.${sig}`;
  return { token, expiresAt };
}

export function revokeSession(token: string): void {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  revokedTokenHashes.add(hash);
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  if (revokedTokenHashes.has(tokenHash)) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    res.status(401).json({ error: 'Invalid session token.' });
    return;
  }

  try {
    const [encodedPayload, providedSig] = parts;
    const payload = Buffer.from(encodedPayload, 'base64url').toString('utf-8');
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payload)
      .digest('base64url');

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Invalid session token.' });
      return;
    }

    const [expStr, , fingerprint] = payload.split('.');
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) {
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }

    if (fingerprint !== getCredentialFingerprint()) {
      res.status(401).json({ error: 'Credentials changed. Please sign in again.' });
      return;
    }

    next();
  } catch {
    res.status(401).json({ error: 'Invalid session token.' });
  }
}

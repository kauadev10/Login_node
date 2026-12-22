import { createHash, randomBytes } from 'node:crypto';
import RefreshSession from '../models/RefreshSession.js';

export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REFRESH_SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function createSession(userId, absoluteExpiresAt = new Date(Date.now() + REFRESH_SESSION_MAX_AGE_MS)) {
  const token = randomBytes(64).toString('base64url');
  const now = Date.now();
  const expiresAt = new Date(Math.min(now + REFRESH_TOKEN_TTL_MS, absoluteExpiresAt.getTime()));

  await RefreshSession.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    absoluteExpiresAt
  });

  return { token, expiresAt };
}

export function criarRefreshSession(userId) {
  return createSession(userId);
}

export async function rotacionarRefreshSession(token) {
  if (typeof token !== 'string' || token.length === 0) return null;

  const session = await RefreshSession.findOneAndDelete({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() }
  });

  if (!session) return null;

  const nextSession = await createSession(session.userId, session.absoluteExpiresAt);
  return { userId: session.userId, ...nextSession };
}

export async function revogarRefreshSession(token) {
  if (typeof token !== 'string' || token.length === 0) return;
  await RefreshSession.deleteOne({ tokenHash: hashToken(token) });
}

export async function buscarRefreshSessionAtiva(token) {
  if (typeof token !== 'string' || token.length === 0) return null;

  return RefreshSession.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() }
  }).select('userId');
}

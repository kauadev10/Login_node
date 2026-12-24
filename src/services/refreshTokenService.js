import mongoose from 'mongoose';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import RefreshSession from '../models/RefreshSession.js';

export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REFRESH_SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_ACTIVE_SESSIONS_PER_USER = 5;

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function createSession(
  userId,
  familyId = randomUUID(),
  absoluteExpiresAt = new Date(Date.now() + REFRESH_SESSION_MAX_AGE_MS),
  dbSession
) {
  const token = randomBytes(64).toString('base64url');
  const now = Date.now();
  const expiresAt = new Date(Math.min(now + REFRESH_TOKEN_TTL_MS, absoluteExpiresAt.getTime()));

  const [session] = await RefreshSession.create([{
    userId,
    familyId,
    tokenHash: hashToken(token),
    active: true,
    expiresAt,
    absoluteExpiresAt
  }], dbSession ? { session: dbSession } : undefined);

  return { token, expiresAt, sessionId: session._id };
}

export async function createRefreshSession(userId) {
  const created = await createSession(userId);
  const olderSessions = await RefreshSession.find({
    userId,
    active: true,
    _id: { $ne: created.sessionId }
  }).sort({ createdAt: -1 }).skip(MAX_ACTIVE_SESSIONS_PER_USER - 1).select('_id');

  if (olderSessions.length) {
    await RefreshSession.updateMany(
      { _id: { $in: olderSessions.map((session) => session._id) } },
      { $set: { active: false, revokedAt: new Date() } }
    );
  }

  return { token: created.token, expiresAt: created.expiresAt };
}

export async function activateLegacyRefreshSessions() {
  await RefreshSession.updateMany(
    { active: { $exists: false } },
    { $set: { active: true } }
  );
}

export async function rotateRefreshSession(token) {
  if (typeof token !== 'string' || token.length === 0) return null;

  const tokenHash = hashToken(token);
  const now = new Date();
  const transaction = await mongoose.startSession();
  let rotatedSession = null;

  try {
    await transaction.withTransaction(async () => {
      const current = await RefreshSession.findOne({
        tokenHash,
        expiresAt: { $gt: now }
      }).session(transaction);

      if (!current) return;

      const familyId = current.familyId || current._id.toString();
      if (!current.active) {
        await RefreshSession.updateMany(
          { familyId, active: true },
          { $set: { active: false, revokedAt: now } },
          { session: transaction }
        );
        return;
      }

      const consumed = await RefreshSession.findOneAndUpdate(
        { _id: current._id, active: { $ne: false }, expiresAt: { $gt: now } },
        { $set: { active: false, usedAt: now, familyId } },
        { new: true, session: transaction }
      );

      if (!consumed) {
        await RefreshSession.updateMany(
          { familyId, active: true },
          { $set: { active: false, revokedAt: now } },
          { session: transaction }
        );
        return;
      }

      const next = await createSession(
        current.userId,
        familyId,
        current.absoluteExpiresAt,
        transaction
      );
      rotatedSession = { userId: current.userId, ...next };
    });

    return rotatedSession;
  } finally {
    await transaction.endSession();
  }
}

export async function revokeRefreshSession(token) {
  if (typeof token !== 'string' || token.length === 0) return;
  await RefreshSession.updateOne(
    { tokenHash: hashToken(token), active: true },
    { $set: { active: false, revokedAt: new Date() } }
  );
}

export async function findActiveRefreshSession(token) {
  if (typeof token !== 'string' || token.length === 0) return null;

  return RefreshSession.findOne({
    tokenHash: hashToken(token),
    active: true,
    expiresAt: { $gt: new Date() }
  }).select('userId');
}

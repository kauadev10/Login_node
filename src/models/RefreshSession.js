import mongoose from 'mongoose';

const RefreshSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
  familyId: { type: String, default: null, index: true },
  tokenHash: { type: String, required: true, unique: true },
  active: { type: Boolean, default: true, required: true, index: true },
  usedAt: { type: Date, default: null },
  revokedAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true, expires: 0 },
  absoluteExpiresAt: { type: Date, required: true }
}, { timestamps: true });

const RefreshSession = mongoose.model('RefreshSession', RefreshSessionSchema);

export default RefreshSession;

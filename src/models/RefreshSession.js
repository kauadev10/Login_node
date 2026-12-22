import mongoose from 'mongoose';

const RefreshSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  absoluteExpiresAt: { type: Date, required: true }
}, { timestamps: true });

const RefreshSession = mongoose.model('RefreshSession', RefreshSessionSchema);

export default RefreshSession;

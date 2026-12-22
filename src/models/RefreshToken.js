import mongoose from 'mongoose';

const RefreshTokenSchema = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },
    token: {
      type: String,
      required: true,
      unique: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

const RefreshToken = mongoose.model('RefreshToken', RefreshTokenSchema);

export default RefreshToken;
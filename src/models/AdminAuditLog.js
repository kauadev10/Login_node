import mongoose from 'mongoose';

const AdminAuditLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  action: { type: String, enum: ['user.deleted'], required: true }
}, { timestamps: { createdAt: true, updatedAt: false } });

const AdminAuditLog = mongoose.model('AdminAuditLog', AdminAuditLogSchema);

export default AdminAuditLog;

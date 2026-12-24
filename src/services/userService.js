import User from '../models/User.js';
import AdminAuditLog from '../models/AdminAuditLog.js';
import RefreshSession from '../models/RefreshSession.js';
import bcrypt from 'bcrypt';

const ADMIN_SORT_FIELDS = {
  name: 'nome',
  email: 'email',
  role: 'role',
  createdAt: 'createdAt'
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listUsersForAdmin({ query, role, page, limit, sort, direction }) {
  const filter = {};

  if (role !== 'all') filter.role = role;
  if (query) {
    const search = new RegExp(escapeRegex(query), 'i');
    filter.$or = [{ nome: search }, { email: search }];
  }

  const sortField = ADMIN_SORT_FIELDS[sort];
  const sortOrder = direction === 'asc' ? 1 : -1;
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select('nome email idade role createdAt')
      .sort({ [sortField]: sortOrder, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
  ]);

  return {
    users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  };
}

export async function getAdminSummary() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [totalUsers, adminUsers, newUsersInLastWeek] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ createdAt: { $gte: since } })
  ]);

  return { totalUsers, adminUsers, newUsersInLastWeek };
}

export async function saveUser(data) {
  const passwordHash = await bcrypt.hash(data.senha, 12)

  const userWithHashedPassword = {
    nome: data.nome,
    email: data.email,
    senhaHash: passwordHash,
    idade: data.idade
  };

  return User.create(userWithHashedPassword);
}

export async function authenticateUser(email, password) {
  const user = await User.findOne({ email });

  if (!user) return null;

  const isPasswordValid = await bcrypt.compare(password, user.senhaHash);

  if (!isPasswordValid) return null;

  return user;
}

export async function findUserById(id){
  const user = User.findById(id);
  return user.select('-senhaHash')
}

export async function deleteUserById(id, actorId) {
  const transaction = await User.startSession();
  let result = 'not-found';

  try {
    await transaction.withTransaction(async () => {
      const target = await User.findById(id).session(transaction);
      if (!target) return;

      if (target.role === 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin' }).session(transaction);
        if (adminCount <= 1) {
          result = 'last-admin';
          return;
        }
      }

      await User.deleteOne({ _id: id }, { session: transaction });
      await RefreshSession.updateMany(
        { userId: id, active: true },
        { $set: { active: false, revokedAt: new Date() } },
        { session: transaction }
      );
      await AdminAuditLog.create([{
        actorId,
        targetId: id,
        action: 'user.deleted'
      }], { session: transaction });
      result = 'deleted';
    });

    return result;
  } finally {
    await transaction.endSession();
  }
}

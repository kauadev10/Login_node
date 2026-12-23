import User from '../models/User.js';

export async function adminMiddleware(req, res, next) {
  const user = await User.findById(req.auth.id).select('role');

  if (!user || user.role !== 'admin') {
    return res.status(404).json({ erro: 'Página não encontrada' });
  }

  return next();
}

import Usuario from '../models/Usuario.js';

export async function adminMiddleware(req, res, next) {
  const usuario = await Usuario.findById(req.auth.id).select('role');

  if (!usuario || usuario.role !== 'admin') {
    return res.status(404).json({ erro: 'Página não encontrada' });
  }

  return next();
}

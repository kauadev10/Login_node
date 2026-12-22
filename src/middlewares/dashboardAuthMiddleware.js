import Usuario from '../models/Usuario.js';
import { buscarRefreshSessionAtiva } from '../services/refreshTokenService.js';

export async function dashboardAuthMiddleware(req, res, next) {
  const session = await buscarRefreshSessionAtiva(req.cookies?.refreshToken);

  if (!session) {
    return res.redirect('/');
  }

  const userExists = await Usuario.exists({ _id: session.userId });

  if (!userExists) {
    return res.redirect('/');
  }

  return next();
}

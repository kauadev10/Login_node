import User from '../models/User.js';
import { findActiveRefreshSession } from '../services/refreshTokenService.js';

export async function dashboardAuthMiddleware(req, res, next) {
  const session = await findActiveRefreshSession(req.cookies?.refreshToken);

  if (!session) {
    return res.redirect('/');
  }

  const userExists = await User.exists({ _id: session.userId });

  if (!userExists) {
    return res.redirect('/');
  }

  res.set('Cache-Control', 'no-store');
  return next();
}

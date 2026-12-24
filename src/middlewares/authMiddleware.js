import jwt from 'jsonwebtoken';
import { getJwtVerificationOptions } from '../config/jwt.js';

function verifyAuthorization(req) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new Error('Cabeçalho de autorização inválido');
  }

  const token = authorization.slice('Bearer '.length);
  const payload = jwt.verify(token, process.env.JWT_SECRET, getJwtVerificationOptions());
  if (typeof payload !== 'object' || typeof payload.sub !== 'string' || typeof payload.exp !== 'number') {
    throw new Error('JWT claims inválidas');
  }
  return payload;
}

export function authMiddleware(req, res, next) {
  let payload;

  try {
    payload = verifyAuthorization(req);
  } catch {
    return res.status(401).json({ erro: 'Token ausente, inválido ou expirado' });
  }

  req.auth = { id: payload.sub };
  return next();
}

export function authNotFoundMiddleware(req, res, next) {
  let payload;

  try {
    payload = verifyAuthorization(req);
  } catch {
    return res.status(404).json({ erro: 'Página não encontrada' });
  }

  req.auth = { id: payload.sub };
  return next();
}
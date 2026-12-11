import jwt from 'jsonwebtoken';

function verificarAutorizacao(req) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new Error('Cabeçalho de autorização inválido');
  }

  const token = authorization.slice('Bearer '.length);
  return jwt.verify(token, process.env.JWT_SECRET);
}

export function authMiddleware(req, res, next) {
  let payload;

  try {
    payload = verificarAutorizacao(req);
  } catch {
    return res.status(401).json({ erro: 'Token ausente, inválido ou expirado' });
  }

  req.auth = payload;
  return next();
}

export function authNotFoundMiddleware(req, res, next) {
  let payload;

  try {
    payload = verificarAutorizacao(req);
  } catch {
    return res.status(404).json({ erro: 'Página não encontrada' });
  }

  req.auth = payload;
  return next();
}
import jwt from 'jsonwebtoken';
import RefreshToken from '../models/RefreshToken.js';
import Usuario from '../models/Usuario.js';

const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES = '7d';
const REFRESH_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000;

export function gerarAccessToken(usuario) {
  return jwt.sign(
    { id: usuario._id, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES }
  );
}

export async function gerarParDeTokens(usuario) {
  const token = gerarAccessToken(usuario);

  const refreshToken = jwt.sign(
    { id: usuario._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES }
  );

  await RefreshToken.create({
    usuarioId: usuario._id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + REFRESH_EXPIRES_MS)
  });

  return { token, refreshToken };
}

export async function renovarAccessToken(refreshToken) {
  if (!refreshToken || typeof refreshToken !== 'string') {
    return { erro: 'Refresh token não informado', status: 400 };
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return { erro: 'Refresh token inválido ou expirado', status: 401 };
  }

  const salvo = await RefreshToken.findOne({
    token: refreshToken,
    usuarioId: payload.id
  });

  if (!salvo) {
    return { erro: 'Refresh token revogado ou não encontrado', status: 401 };
  }

  const usuario = await Usuario.findById(payload.id);
  if (!usuario) {
    return { erro: 'Usuário não encontrado', status: 404 };
  }

  return { token: gerarAccessToken(usuario) };
}

export async function revogarRefreshToken(refreshToken) {
  if (!refreshToken || typeof refreshToken !== 'string') return;
  await RefreshToken.deleteOne({ token: refreshToken });
}
import { authenticateUser, findUserById, saveUser } from '../services/userService.js';
import User from '../models/User.js';
import { getJwtSigningOptions } from '../config/jwt.js';
import {
  createRefreshSession,
  revokeRefreshSession,
  rotateRefreshSession
} from '../services/refreshTokenService.js';
import jwt from 'jsonwebtoken';

const REFRESH_COOKIE_NAME = 'refreshToken';
const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
  };
}

function setRefreshCookie(res, refreshSession) {
  res.cookie(REFRESH_COOKIE_NAME, refreshSession.token, {
    ...refreshCookieOptions(),
    maxAge: refreshSession.expiresAt.getTime() - Date.now()
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
  res.clearCookie(REFRESH_COOKIE_NAME, { ...refreshCookieOptions(), path: '/user/auth' });
}

function generateAccessToken(user) {
  return jwt.sign(
    {},
    process.env.JWT_SECRET,
    { ...getJwtSigningOptions(ACCESS_TOKEN_TTL_SECONDS), subject: user._id.toString() }
  );
}

function accessTokenResponse(user) {
  return {
    token: generateAccessToken(user),
    expiresIn: ACCESS_TOKEN_TTL_SECONDS
  };
}

export async function createUser(req, res){
  const { nome: name, email, senha: password, idade: age } = req.body;
  
  if( !name ){
    return res.status(400).json({ erro: "Nome invalido! preencha novamente" });

  } else if( !email ){
    return res.status(400).json({ erro: "Email invalido" });

  }else if( age == undefined ){
    return res.status(400).json({ erro: "Idade invalida!" });

  }else{

    if(typeof name !== 'string'){
      return res.status(400).json({ erro: "O nome precisa ser um texto" })
    };
    if(typeof password !== 'string' || password === ""){
      return res.status(400).json({ erro: "A senha precisa ser preenchida com caracteres validos!" })
    };
    const trimmedName = name.trim();
    if(!trimmedName){
      return res.status(400).json({ erro: "O nome não pode ficar vazio" })
    };
    if(typeof email !== 'string'){
      return res.status(400).json({ erro: "O email precisa ser um texto" })
    };
    const trimmedEmail = email.trim();
    if(!trimmedEmail){
      return res.status(400).json({ erro: "O email não pode ficar vazio" })
    };
    if(typeof age !== 'number'){
      return res.status(400).json({ erro: "A idade precisa ser um número!" });
    };
    if(age < 0){
        return res.status(400).json({ erro: "A idade precisa ser maior ou igual a 0" })
    };

    const isAgeInteger = Number.isInteger(age);

    if(isAgeInteger === false){
      return res.status(400).json({ erro: "A idade precisa ser um número inteiro" })
    };

    const user = await saveUser({
      nome: trimmedName,
      email: trimmedEmail,
      senha: password,
      idade: age
    });

    const userResponse = {
      nome: user.nome,
      email: user.email,
      idade: user.idade
    }

    res.status(201).json(userResponse);
  };

}

export async function login(req, res){
  const { email, senha: password } = req.body;

  if( typeof email !== "string" || !email || email === ""){
    return res.status(400).json({ erro: "Email invalido, preencha o campo" });
  }

  if( typeof password !== "string" || !password || password === ""){
    return res.status(400).json({ erro: "Senha invalida, preencha o campo" });
  }

  const authenticatedUser = await authenticateUser(email, password);

  if (!authenticatedUser) {
    return res.status(401).json({ erro: "Email ou senha inválidos" });
  }

  if (req.cookies?.[REFRESH_COOKIE_NAME]) {
    await revokeRefreshSession(req.cookies[REFRESH_COOKIE_NAME]);
  }

  const refreshSession = await createRefreshSession(authenticatedUser._id);
  clearRefreshCookie(res);
  setRefreshCookie(res, refreshSession);

  return res.status(200).json({
    ...accessTokenResponse(authenticatedUser),
    usuario:{
      email: authenticatedUser.email,
      nome: authenticatedUser.nome
    }
  });
  
}

export async function getMyProfile(req, res){
  const userProfile = await findUserById(req.auth.id);

  if(!userProfile){
    return res.status(404).json({ erro: "Usuario não encontrado" })
  }else{
    return res.status(200).json(userProfile);
  }
}

export async function refreshAccessToken(req, res) {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  if (!refreshToken) {
    return res.status(401).json({ erro: 'Sessão ausente ou expirada' });
  }

  const refreshSession = await rotateRefreshSession(refreshToken);

  if (!refreshSession) {
    clearRefreshCookie(res);
    return res.status(401).json({ erro: 'Sessão ausente ou expirada' });
  }

  const user = await User.findById(refreshSession.userId).select('_id email');

  if (!user) {
    await revokeRefreshSession(refreshSession.token);
    clearRefreshCookie(res);
    return res.status(401).json({ erro: 'Sessão ausente ou expirada' });
  }

  clearRefreshCookie(res);
  setRefreshCookie(res, refreshSession);
  return res.json(accessTokenResponse(user));
}

export async function logout(req, res) {
  await revokeRefreshSession(req.cookies?.[REFRESH_COOKIE_NAME]);
  clearRefreshCookie(res);
  return res.status(204).end();
}
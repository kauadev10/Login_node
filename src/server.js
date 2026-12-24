import mongoose from 'mongoose'
import app from './app.js';
import { activateLegacyRefreshSessions } from './services/refreshTokenService.js';

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI precisa estar configurada no ambiente.');
}

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32) {
  throw new Error('JWT_SECRET precisa ter pelo menos 32 bytes.');
}

mongoose.connect(mongoUri)
  .then(() => {
    return activateLegacyRefreshSessions();
  })
  .then(() => {
    console.log("Conectado ao banco de dados Mongo");
    app.listen(3005, () => console.log("Servidor rodando"));
  })
  .catch((error) => console.error("Erro ao conectar com Mongo:", error));
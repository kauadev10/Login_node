import mongoose from 'mongoose'
import app from './app.js';

const banco = process.env.MONGODB_URI;

mongoose.connect(banco)
  .then(() => {
    console.log("Conectado ao banco de dados Mongo");
    app.listen(3005, () => console.log("Servidor rodando"));
  })
  .catch((erro) => console.error("Erro ao conectar com Mongo:", erro));
import mongoose from 'mongoose'
import app from './app.js';

const mongoUri = process.env.MONGODB_URI;

mongoose.connect(mongoUri)
  .then(() => {
    console.log("Conectado ao banco de dados Mongo");
    app.listen(3005, () => console.log("Servidor rodando"));
  })
  .catch((error) => console.error("Erro ao conectar com Mongo:", error));
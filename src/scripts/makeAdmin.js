import mongoose from 'mongoose';
import Usuario from '../models/Usuario.js';

const email = process.argv[2]?.trim();

if (!email) {
  console.error('Informe o email de uma conta já cadastrada.');
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Usuario.updateMany(
      { role: { $exists: false } },
      { $set: { role: 'user' } }
    );

    const usuario = await Usuario.findOneAndUpdate(
      { email },
      { $set: { role: 'admin' } },
      { new: true, runValidators: true }
    ).select('email role');

    if (!usuario) {
      console.error('Nenhuma conta encontrada com esse email.');
      process.exitCode = 1;
    } else {
      console.log(`Permissão de administrador concedida para ${usuario.email}.`);
    }
  } catch (erro) {
    console.error('Não foi possível conceder a permissão de administrador:', erro);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

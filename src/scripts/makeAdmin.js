import mongoose from 'mongoose';
import User from '../models/User.js';

const email = process.argv[2]?.trim();

if (!email) {
  console.error('Informe o email de uma conta já cadastrada.');
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await User.updateMany(
      { role: { $exists: false } },
      { $set: { role: 'user' } }
    );

    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: 'admin' } },
      { new: true, runValidators: true }
    ).select('email role');

    if (!user) {
      console.error('Nenhuma conta encontrada com esse email.');
      process.exitCode = 1;
    } else {
      console.log(`Permissão de administrador concedida para ${user.email}.`);
    }
  } catch (error) {
    console.error('Não foi possível conceder a permissão de administrador:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

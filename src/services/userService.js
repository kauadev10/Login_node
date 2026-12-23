import User from '../models/User.js';
import bcrypt from 'bcrypt';

export async function listUsersForAdmin() {
  return User.find().select('nome email idade role createdAt');
}

export async function saveUser(data) {
  const passwordHash = await bcrypt.hash(data.senha, 12)

  const userWithHashedPassword = {
    nome: data.nome,
    email: data.email,
    senhaHash: passwordHash,
    idade: data.idade
  };

  return User.create(userWithHashedPassword);
}

export async function authenticateUser(email, password) {
  const user = await User.findOne({ email });

  if (!user) return null;

  const isPasswordValid = await bcrypt.compare(password, user.senhaHash);

  if (!isPasswordValid) return null;

  return user;
}

export async function findUserById(id){
  const user = User.findById(id);
  return user.select('-senhaHash')
}

export async function deleteUserById(id) {
  return User.findByIdAndDelete(id);
}

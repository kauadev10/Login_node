import mongoose from 'mongoose';
import { deleteUserById, listUsersForAdmin } from '../services/userService.js';

export async function listUsers(req, res) {
  const users = await listUsersForAdmin();
  return res.json(users);
}

export async function deleteUser(req, res) {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ erro: 'Identificador de usuário inválido' });
  }

  if (id === req.auth.id) {
    return res.status(400).json({ erro: 'Não é permitido apagar a própria conta nesta tela' });
  }

  const user = await deleteUserById(id);

  if (!user) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  return res.status(204).end();
}

import mongoose from 'mongoose';
import { deleteUserById, getAdminSummary, listUsersForAdmin } from '../services/userService.js';

export async function listUsers(req, res) {
  const {
    q = '',
    role = 'all',
    page: pageParam = '1',
    limit: limitParam = '10',
    sort = 'createdAt',
    direction = 'desc'
  } = req.query;

  const page = Number(pageParam);
  const limit = Number(limitParam);
  const allowedSortFields = ['name', 'email', 'role', 'createdAt'];

  if (
    typeof q !== 'string' || q.length > 100 ||
    !['all', 'user', 'admin'].includes(role) ||
    !Number.isSafeInteger(page) || page < 1 || page > 100_000 ||
    !Number.isSafeInteger(limit) || limit < 1 || limit > 50 ||
    !allowedSortFields.includes(sort) ||
    !['asc', 'desc'].includes(direction)
  ) {
    return res.status(400).json({ erro: 'Parâmetros de busca ou paginação inválidos' });
  }

  const result = await listUsersForAdmin({
    query: q.trim(),
    role,
    page,
    limit,
    sort,
    direction
  });
  return res.json(result);
}

export async function getSummary(req, res) {
  return res.json(await getAdminSummary());
}

export async function deleteUser(req, res) {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ erro: 'Identificador de usuário inválido' });
  }

  if (id === req.auth.id) {
    return res.status(400).json({ erro: 'Não é permitido apagar a própria conta nesta tela' });
  }

  const result = await deleteUserById(id, req.auth.id);

  if (result === 'not-found') {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  if (result === 'last-admin') {
    return res.status(409).json({ erro: 'Não é permitido remover o último administrador' });
  }

  return res.status(204).end();
}

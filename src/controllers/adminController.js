import mongoose from 'mongoose';
import { excluirUsuarioPorId, listarUsuariosAdmin } from '../services/userService.js';

export async function listarUsuarios(req, res) {
  const usuarios = await listarUsuariosAdmin();
  return res.json(usuarios);
}

export async function excluirUsuario(req, res) {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ erro: 'Identificador de usuário inválido' });
  }

  if (id === req.auth.id) {
    return res.status(400).json({ erro: 'Não é permitido apagar a própria conta nesta tela' });
  }

  const usuario = await excluirUsuarioPorId(id);

  if (!usuario) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  return res.status(204).end();
}

import Usuario from '../models/Usuario.js';
import bcrypt from 'bcrypt';

export async function listarUsuariosAdmin() {
  return Usuario.find().select('nome email idade role createdAt');
}

export async function salvarUsuario(dados) {
  const senhaHash = await bcrypt.hash(dados.senha, 12)

  const usuarioCriptografado = {
    nome: dados.nome,
    email: dados.email,
    senhaHash: senhaHash,
    idade: dados.idade
  };

  return Usuario.create(usuarioCriptografado);
}

export async function autenticarUsuario(email, senha) {
  const usuario = await Usuario.findOne({ email });

  if (!usuario) return null;

  const senhaCorreta = await bcrypt.compare(senha, usuario.senhaHash);

  if (!senhaCorreta) return null;

  return usuario;
}

export async function buscarUsuarioPorId(id){
  const usuario = Usuario.findById(id);
  return usuario.select('-senhaHash')
}

export async function excluirUsuarioPorId(id) {
  return Usuario.findByIdAndDelete(id);
}

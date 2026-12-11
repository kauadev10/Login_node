import { autenticarUsuario, buscarUsuarioPorId, salvarUsuario } from '../services/userService.js';
import jwt from 'jsonwebtoken';

export async function criarUsuario(req, res){
  const { nome, email, senha, idade } = req.body;
  
  if( !nome ){
    return res.status(400).json({ erro: "Nome invalido! preencha novamente" });

  } else if( !email ){
    return res.status(400).json({ erro: "Email invalido" });

  }else if( idade == undefined ){
    return res.status(400).json({ erro: "Idade invalida!" });

  }else{

    if(typeof nome !== 'string'){
      return res.status(400).json({ erro: "O nome precisa ser um texto" })
    };
    if(typeof senha !== 'string' || senha === ""){
      return res.status(400).json({ erro: "A senha precisa ser preenchida com caracteres validos!" })
    };
    const nomeLimpo = nome.trim();
    if(!nomeLimpo){
      return res.status(400).json({ erro: "O nome não pode ficar vazio" })
    };
    if(typeof email !== 'string'){
      return res.status(400).json({ erro: "O email precisa ser um texto" })
    };
    const emailLimpo = email.trim();
    if(!emailLimpo){
      return res.status(400).json({ erro: "O email não pode ficar vazio" })
    };
    if(typeof idade !== 'number'){
      return res.status(400).json({ erro: "A idade precisa ser um número!" });
    };
    if(idade < 0){
        return res.status(400).json({ erro: "A idade precisa ser maior ou igual a 0" })
    };

    const idadeInt = Number.isInteger(idade);

    if(idadeInt === false){
      return res.status(400).json({ erro: "A idade precisa ser um número inteiro" })
    };

    const usuario = await salvarUsuario({
      nome: nomeLimpo,
      email: emailLimpo,
      senha: senha,
      idade: idade
    });

    const usuarioPronto = {
      nome: usuario.nome,
      email: usuario.email, 
      idade: usuario.idade
    }

    res.status(201).json(usuarioPronto);
  };

}

export async function validarLogin(req, res){
  const { email, senha } = req.body;

  if( typeof email !== "string" || !email || email === ""){
    return res.status(400).json({ erro: "Email invalido, preencha o campo" });
  }

  if( typeof senha !== "string" || !senha || senha === ""){
    return res.status(400).json({ erro: "Senha invalida, preencha o campo" });
  }

  const usuarioValidado = await autenticarUsuario(email, senha);

  if (!usuarioValidado) {
    return res.status(401).json({ erro: "Email ou senha inválidos" });
  }

  const token = jwt.sign(
  { id: usuarioValidado._id, email: usuarioValidado.email },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
  );

  return res.status(200).json({
    token,
    usuario:{
      email: usuarioValidado.email,
      nome: usuarioValidado.nome
    }
  });
  
}

export async function obterMeuPerfil(req, res){
  const perfilUsuario = await buscarUsuarioPorId(req.auth.id);

  if(!perfilUsuario){
    return res.status(404).json({ erro: "Usuario não encontrado" })
  }else{
    return res.status(200).json(perfilUsuario);
  }
}
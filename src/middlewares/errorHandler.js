

export function errorHandler(err, req, res, next) {
  if (err.code === 11000) {
    return res.status(409).json({ erro: "Email já cadastrado" });
  }

  console.error(err);
  return res.status(500).json({ erro: "Erro interno do servidor" });
}
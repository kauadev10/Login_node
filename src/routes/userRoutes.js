import express from 'express';
import { criarUsuario, encerrarSessao, obterMeuPerfil, renovarAccessToken } from '../controllers/userController.js';
import { validarLogin } from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();


router.get('/me', authMiddleware, obterMeuPerfil);

router.post('/', criarUsuario);

router.post('/login', validarLogin);
router.post('/auth/refresh', renovarAccessToken);
router.post('/auth/logout', encerrarSessao);


export default router
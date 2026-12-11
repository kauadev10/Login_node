import express from 'express';
import { criarUsuario, obterMeuPerfil } from '../controllers/userController.js';
import { validarLogin } from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();


router.get('/me', authMiddleware, obterMeuPerfil)

router.post('/', criarUsuario);

router.post('/login', validarLogin);




export default router
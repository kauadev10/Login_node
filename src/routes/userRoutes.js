import express from "express";
import {
    criarUsuario,
    obterMeuPerfil,
    validarLogin,
    refreshToken,
    logout
} from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/me', authMiddleware, obterMeuPerfil);
router.post('/', criarUsuario);
router.post('/login', validarLogin);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

export default router;
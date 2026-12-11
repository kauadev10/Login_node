import express from 'express';
import { excluirUsuario, listarUsuarios } from '../controllers/adminController.js';
import { adminMiddleware } from '../middlewares/adminMiddleware.js';
import { authNotFoundMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authNotFoundMiddleware, adminMiddleware);
router.get('/users', listarUsuarios);
router.delete('/users/:id', excluirUsuario);

export default router;

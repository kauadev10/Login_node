import express from 'express';
import { deleteUser, getSummary, listUsers } from '../controllers/adminController.js';
import { adminMiddleware } from '../middlewares/adminMiddleware.js';
import { authNotFoundMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authNotFoundMiddleware, adminMiddleware);
router.get('/summary', getSummary);
router.get('/users', listUsers);
router.delete('/users/:id', deleteUser);

export default router;

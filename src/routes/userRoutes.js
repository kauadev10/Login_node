import express from 'express';
import { createUser, logout, getMyProfile, refreshAccessToken } from '../controllers/userController.js';
import { login } from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();


router.get('/me', authMiddleware, getMyProfile);

router.post('/', createUser);

router.post('/login', login);
router.post('/auth/refresh', refreshAccessToken);
router.post('/auth/logout', logout);


export default router
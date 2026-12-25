import express from 'express';
import { createUser, logout, getMyProfile, refreshAccessToken } from '../controllers/userController.js';
import { login } from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  createRateLimiter,
  loginRateLimit,
  refreshRateLimit,
  requireSameOrigin
} from '../middlewares/authRequestGuards.js';

const router = express.Router();
const logoutRateLimit = createRateLimiter({ limit: 30, windowMs: 15 * 60 * 1000 });


router.get('/me', authMiddleware, getMyProfile);

router.post('/', createUser);

router.post('/login', requireSameOrigin, loginRateLimit, login);
router.post('/auth/refresh', requireSameOrigin, refreshRateLimit, refreshAccessToken);
router.post('/auth/logout', requireSameOrigin, logoutRateLimit, logout);


export default router
import express, { Router, Request, Response } from 'express';
import { register, login, getMe } from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router: Router = express.Router();

// Регистрация нового пользователя
router.post('/register', register as express.RequestHandler);

// Авторизация пользователя
router.post('/login', login as express.RequestHandler);

// Получение информации о текущем пользователе
router.get('/me', authMiddleware as express.RequestHandler, getMe as express.RequestHandler);

export default router; 
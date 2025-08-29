import express, { Router } from 'express';
import { sendMessage, getMessages, getMessage, deleteMessage } from '../controllers/messageController';
import { authMiddleware, adminAuth } from '../middlewares/authMiddleware';

const router: Router = express.Router();

// Отправка сообщения (доступно всем)
router.post('/', sendMessage as express.RequestHandler);

// Получение списка всех сообщений (только для админа)
router.get('/', authMiddleware as express.RequestHandler, adminAuth as express.RequestHandler, getMessages as express.RequestHandler);

// Получение одного сообщения (только для админа)
router.get('/:id', authMiddleware as express.RequestHandler, adminAuth as express.RequestHandler, getMessage as express.RequestHandler);

// Удаление сообщения (только для админа)
router.delete('/:id', authMiddleware as express.RequestHandler, adminAuth as express.RequestHandler, deleteMessage as express.RequestHandler);

export default router; 
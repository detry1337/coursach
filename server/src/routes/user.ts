import express, { Router } from 'express';
import { getUserProfile, updateUserProfile, updateUserAvatar, getAllUsers } from '../controllers/userController';
import { authMiddleware, adminAuth } from '../middlewares/authMiddleware';
import { uploadImage, handleUploadError } from '../middlewares/uploadMiddleware';

const router: Router = express.Router();

// Получение профиля текущего пользователя
router.get('/profile', authMiddleware as express.RequestHandler, getUserProfile as express.RequestHandler);

// Обновление профиля текущего пользователя
router.put('/profile', authMiddleware as express.RequestHandler, updateUserProfile as express.RequestHandler);

// Обновление аватара текущего пользователя
router.put('/avatar', authMiddleware as express.RequestHandler, uploadImage, handleUploadError as express.RequestHandler, updateUserAvatar as express.RequestHandler);

// Получение списка всех пользователей (только для админа)
router.get('/', authMiddleware as express.RequestHandler, adminAuth as express.RequestHandler, getAllUsers as express.RequestHandler);

export default router; 
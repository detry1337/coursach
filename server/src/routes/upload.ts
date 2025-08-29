import express, { Router } from 'express';
import { uploadImage as processUpload } from '../controllers/uploadController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { uploadImage, handleUploadError } from '../middlewares/uploadMiddleware';

const router: Router = express.Router();

// Загрузка изображения (требуется авторизация)
router.post('/image', authMiddleware as express.RequestHandler, uploadImage, handleUploadError as express.RequestHandler, processUpload as express.RequestHandler);

export default router; 
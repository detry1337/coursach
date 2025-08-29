import express from 'express';
import { isAuth, isAdmin } from '../middleware/authMiddleware';
import {
  getAllTrainers,
  getTrainerById,
  createTrainer,
  updateTrainer,
  deleteTrainer
} from '../controllers/trainersController';

const router = express.Router();

// Публичные маршруты
router.get('/', getAllTrainers);
router.get('/:id', getTrainerById);

// Маршруты требующие аутентификацию и права администратора
router.post('/', isAuth, isAdmin, createTrainer);
router.put('/:id', isAuth, isAdmin, updateTrainer);
router.delete('/:id', isAuth, isAdmin, deleteTrainer);

export default router; 
import express from 'express';
import { isAuth, isAdmin } from '../middleware/authMiddleware';
import {
  getAllWorkouts,
  getWorkoutById,
  createWorkout,
  updateWorkout,
  deleteWorkout
} from '../controllers/workoutsController';

const router = express.Router();

// Публичные маршруты
router.get('/', getAllWorkouts);
router.get('/:id', getWorkoutById);

// Маршруты требующие аутентификацию и права администратора
router.post('/', isAuth, isAdmin, createWorkout);
router.put('/:id', isAuth, isAdmin, updateWorkout);
router.delete('/:id', isAuth, isAdmin, deleteWorkout);

export default router; 
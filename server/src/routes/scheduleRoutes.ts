import express from 'express';
import { isAuth, isAdmin } from '../middleware/authMiddleware';
import {
  getAllSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getScheduleByDate
} from '../controllers/scheduleController';

const router = express.Router();

// Публичные маршруты
router.get('/', getAllSchedules);
router.get('/date/:date', getScheduleByDate);
router.get('/:id', getScheduleById);

// Маршруты требующие аутентификацию и права администратора
router.post('/', isAuth, isAdmin, createSchedule);
router.put('/:id', isAuth, isAdmin, updateSchedule);
router.delete('/:id', isAuth, isAdmin, deleteSchedule);

export default router; 
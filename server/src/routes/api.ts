import express from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import subscriptionRoutes from './subscriptionRoutes';
import messagesRoutes from './messagesRoutes';
import uploadRoutes from './uploadRoutes';
import { checkHealth } from '../controllers/authController';
import trainerRoutes from './trainerRoutes';
import workoutRoutes from './workoutRoutes';
import scheduleRoutes from './scheduleRoutes';
import bookingRoutes from './bookingRoutes';

const router = express.Router();

// Проверка состояния сервера
router.get('/health', checkHealth);

// Маршруты для авторизации
router.use('/auth', authRoutes);

// Маршруты для пользователей
router.use('/users', userRoutes);

// Маршруты для абонементов
router.use('/subscriptions', subscriptionRoutes);

// Маршруты для сообщений
router.use('/messages', messagesRoutes);

// Маршруты для загрузки файлов
router.use('/upload', uploadRoutes);

// Маршруты для тренеров
router.use('/trainers', trainerRoutes);

// Маршруты для тренировок
router.use('/workouts', workoutRoutes);

// Маршруты для расписания
router.use('/schedules', scheduleRoutes);

// Маршруты для бронирований
router.use('/bookings', bookingRoutes);

export default router; 
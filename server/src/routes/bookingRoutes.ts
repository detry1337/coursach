import express from 'express';
import { isAuth, isAdmin } from '../middleware/authMiddleware';
import {
  getAllBookings,
  getUserBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
  cancelBooking
} from '../controllers/bookingsController';

const router = express.Router();

// Маршруты требующие аутентификацию
router.get('/user/:userId', isAuth, getUserBookings);
router.post('/', isAuth, createBooking);
router.put('/:id/cancel', isAuth, cancelBooking);

// Маршруты требующие права администратора
router.get('/', isAuth, isAdmin, getAllBookings);
router.get('/:id', isAuth, isAdmin, getBookingById);
router.put('/:id/status', isAuth, isAdmin, updateBookingStatus);

export default router; 
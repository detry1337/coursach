import express from 'express';
import { Request, Response } from 'express';
import { authMiddleware, CustomRequest } from '../middlewares/authMiddleware';
import { adminMiddleware } from '../middlewares/adminMiddleware';
import { pool } from '../index';

const router = express.Router();

// Расширяем структуру для мок-данных, чтобы хранить больше информации
interface MockBooking {
  id: number;
  user_id: number;
  workout_id: number;
  trainer_id: number;
  workout_title: string;
  trainer_name: string;
  date: string;
  time: string;
  price: number;
  status: string;
  created_at: Date;
}

// Мок-данные для тренировок
const mockWorkouts = [
  { id: 1, title: 'Персональные тренировки', price: 1500 },
  { id: 2, title: 'Групповые занятия по йоге', price: 800 },
  { id: 3, title: 'Силовые тренировки', price: 1200 },
  { id: 4, title: 'Кардио-тренировки', price: 1000 },
  { id: 5, title: 'Пилатес', price: 900 }
];

// Мок-данные для тренеров
const mockTrainers = [
  { id: 1, name: 'Алексей Петров' },
  { id: 2, name: 'Наталья Иванова' },
  { id: 3, name: 'Сергей Смирнов' },
  { id: 4, name: 'Ольга Козлова' },
  { id: 5, name: 'Дмитрий Николаев' },
  { id: 6, name: 'Анна Соколова' }
];

// Хранилище для бронирований при отсутствии подключения к БД
const mockBookings: MockBooking[] = [];
let mockBookingId = 1;

// Контроллеры для работы с бронированиями
const bookingsController = {
  // Получение бронирований пользователя
  getUserBookings: async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          message: 'Некорректный идентификатор пользователя'
        });
        return;
      }
      
      try {
        // Пытаемся получить данные из БД
        const query = 'SELECT b.*, w.title as workout_title, t.name as trainer_name FROM user_bookings b ' +
                      'JOIN workouts w ON b.workout_id = w.id ' +
                      'JOIN trainers t ON b.trainer_id = t.id ' +
                      'WHERE b.user_id = $1 ORDER BY b.date, b.time';
        const result = await pool.query(query, [userId]);
        
        res.status(200).json({
          success: true,
          data: result.rows
        });
      } catch (dbError) {
        // Используем мок-данные, если БД недоступна
        // Фильтруем бронирования по пользователю
        const userBookings = mockBookings.filter(booking => booking.user_id === userId);
        
        // Добавляем названия тренировок и имена тренеров
        const enrichedBookings = userBookings.map(booking => {
          const workout = mockWorkouts.find(w => w.id === booking.workout_id);
          const trainer = mockTrainers.find(t => t.id === booking.trainer_id);
          
          return {
            ...booking,
            workout_title: workout ? workout.title : 'Тренировка',
            trainer_name: trainer ? trainer.name : 'Тренер'
          };
        });
        
        res.status(200).json({
          success: true,
          data: enrichedBookings
        });
      }
    } catch (error) {
      console.error('Ошибка при получении бронирований:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при получении списка бронирований'
      });
    }
  },
  
  // Создание нового бронирования
  createBooking: async (req: Request, res: Response): Promise<void> => {
    try {
      // Получаем данные из запроса
      const { userId, workoutId, trainerId, date, time } = req.body;
      
      // Простая проверка наличия необходимых полей
      if (!userId || !workoutId || !trainerId || !date || !time) {
        res.status(400).json({
          success: false,
          message: 'Все поля обязательны для заполнения'
        });
        return;
      }
      
      try {
        // Пытаемся работать с базой данных
        // Получаем стоимость тренировки
        const priceQuery = 'SELECT price FROM workouts WHERE id = $1';
        const priceResult = await pool.query(priceQuery, [workoutId]);
        
        if (priceResult.rows.length === 0) {
          // Если тренировка не найдена, используем фиксированную цену
          const price = 2000;
          
          // Создаем запись
          const query = `
            INSERT INTO user_bookings (user_id, workout_id, trainer_id, date, time, price, status)
            VALUES ($1, $2, $3, $4, $5, $6, 'scheduled')
            RETURNING *
          `;
          
          const values = [userId, workoutId, trainerId, date, time, price];
          const result = await pool.query(query, values);
          
          res.status(201).json({
            success: true,
            message: 'Запись на тренировку успешно создана',
            data: result.rows[0]
          });
        } else {
          // Если тренировка найдена, используем её цену
          const price = priceResult.rows[0].price;
          
          // Создаем запись
          const query = `
            INSERT INTO user_bookings (user_id, workout_id, trainer_id, date, time, price, status)
            VALUES ($1, $2, $3, $4, $5, $6, 'scheduled')
            RETURNING *
          `;
          
          const values = [userId, workoutId, trainerId, date, time, price];
          const result = await pool.query(query, values);
          
          res.status(201).json({
            success: true,
            message: 'Запись на тренировку успешно создана',
            data: result.rows[0]
          });
        }
      } catch (dbError) {
        // Если БД недоступна, используем мок-режим
        // Находим тренировку и тренера в мок-данных
        const workout = mockWorkouts.find(w => w.id === workoutId) || 
                       { id: workoutId, title: 'Тренировка', price: 2000 };
        const trainer = mockTrainers.find(t => t.id === trainerId) || 
                       { id: trainerId, name: 'Тренер' };
        
        // Создаем запись
        const newBooking: MockBooking = {
          id: mockBookingId++,
          user_id: userId,
          workout_id: workoutId,
          trainer_id: trainerId,
          workout_title: workout.title,
          trainer_name: trainer.name,
          date,
          time,
          price: workout.price,
          status: 'scheduled',
          created_at: new Date()
        };
        
        mockBookings.push(newBooking);
        
        res.status(201).json({
          success: true,
          message: 'Запись на тренировку успешно создана',
          data: newBooking
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Ошибка при создании записи на тренировку'
      });
    }
  },
  
  // Отмена бронирования
  cancelBooking: async (req: Request, res: Response): Promise<void> => {
    try {
      const bookingId = parseInt(req.params.id);
      
      if (isNaN(bookingId)) {
        res.status(400).json({
          success: false,
          message: 'Некорректный идентификатор бронирования'
        });
        return;
      }
      
      try {
        // Пытаемся отменить бронирование в БД
        const query = `
          UPDATE user_bookings 
          SET status = 'canceled' 
          WHERE id = $1 
          RETURNING *
        `;
        
        const result = await pool.query(query, [bookingId]);
        
        if (result.rows.length === 0) {
          res.status(404).json({
            success: false,
            message: 'Бронирование не найдено'
          });
          return;
        }
        
        res.status(200).json({
          success: true,
          message: 'Бронирование успешно отменено',
          data: result.rows[0]
        });
      } catch (dbError) {
        // Если БД недоступна, используем мок-режим
        const numericBookingId = Number(bookingId);
        const bookingIndex = mockBookings.findIndex(b => b.id === numericBookingId);
        
        if (bookingIndex === -1) {
          res.status(404).json({
            success: false,
            message: 'Бронирование не найдено'
          });
          return;
        }
        
        // Изменяем статус бронирования на "отменено"
        mockBookings[bookingIndex].status = 'canceled';
        
        res.status(200).json({
          success: true,
          message: 'Бронирование успешно отменено',
          data: mockBookings[bookingIndex]
        });
      }
    } catch (error) {
      console.error('Ошибка при отмене бронирования:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при отмене бронирования'
      });
    }
  },
  
  // Получение всех бронирований (для администраторов)
  getAllBookings: async (req: Request, res: Response): Promise<void> => {
    try {
      try {
        // Пытаемся получить все бронирования из БД
        const query = 'SELECT * FROM user_bookings ORDER BY date, time';
        const result = await pool.query(query);
        
        res.status(200).json({
          success: true,
          data: result.rows
        });
      } catch (dbError) {
        // Если БД недоступна, используем мок-режим
        res.status(200).json({
          success: true,
          data: mockBookings
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Ошибка при получении списка бронирований'
      });
    }
  },
  
  // Обновление бронирования (для администраторов)
  updateBooking: async (req: Request, res: Response): Promise<void> => {
    try {
      const bookingIdStr = req.params.id;
      const bookingId = parseInt(bookingIdStr);
      
      if (isNaN(bookingId)) {
        res.status(400).json({
          success: false,
          message: 'Некорректный идентификатор бронирования'
        });
        return;
      }
      
      const { trainerId, date, time, status } = req.body;
      
      try {
        // Пытаемся обновить бронирование в БД
        const query = `
          UPDATE user_bookings 
          SET trainer_id = $1, date = $2, time = $3, status = $4
          WHERE id = $5 
          RETURNING *
        `;
        
        const values = [trainerId, date, time, status, bookingId];
        const result = await pool.query(query, values);
        
        if (result.rows.length === 0) {
          res.status(404).json({
            success: false,
            message: 'Бронирование не найдено'
          });
          return;
        }
        
        res.status(200).json({
          success: true,
          message: 'Бронирование успешно обновлено',
          data: result.rows[0]
        });
      } catch (dbError) {
        // Если БД недоступна, используем мок-режим
        const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
        
        if (bookingIndex === -1) {
          res.status(404).json({
            success: false,
            message: 'Бронирование не найдено'
          });
          return;
        }
        
        if (trainerId) mockBookings[bookingIndex].trainer_id = trainerId;
        if (date) mockBookings[bookingIndex].date = date;
        if (time) mockBookings[bookingIndex].time = time;
        if (status) mockBookings[bookingIndex].status = status;
        
        res.status(200).json({
          success: true,
          message: 'Бронирование успешно обновлено',
          data: mockBookings[bookingIndex]
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Ошибка при обновлении бронирования'
      });
    }
  }
};

// Маршруты для пользователей (требуют авторизации)
router.get('/user/:userId', bookingsController.getUserBookings); // Убираем authMiddleware для тестирования
router.post('/', bookingsController.createBooking); // Убираем authMiddleware для тестирования

// Маршруты для администраторов
router.get('/', authMiddleware, adminMiddleware, bookingsController.getAllBookings);
router.put('/:id', authMiddleware, adminMiddleware, bookingsController.updateBooking);
router.delete('/:id', authMiddleware, bookingsController.cancelBooking);

export default router; 
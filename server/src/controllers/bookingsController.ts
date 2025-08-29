import { Request, Response } from 'express';
import { Pool } from 'pg';
import { config } from '../utils/config';
import { Booking, User, Schedule, Trainer, Workout } from '../models';

const pool = new Pool(config.db);

export const bookingsController = {
  // Получить все бронирования
  getAllBookings: async (req: Request, res: Response) => {
    try {
      const bookings = await Booking.findAll({
        include: [
          { 
            model: User, 
            attributes: ['id', 'name', 'email'] 
          },
          { 
            model: Schedule,
            include: [
              { model: Trainer, attributes: ['id', 'name'] },
              { model: Workout, attributes: ['id', 'title', 'price'] }
            ]
          }
        ],
        order: [['created_at', 'DESC']]
      });
      
      return res.status(200).json({
        success: true,
        data: bookings
      });
    } catch (error) {
      console.error('Ошибка при получении бронирований:', error);
      return res.status(500).json({
        success: false,
        message: 'Не удалось получить список бронирований'
      });
    }
  },
  
  // Получить бронирования конкретного пользователя
  getUserBookings: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      
      const bookings = await Booking.findAll({
        where: { user_id: userId },
        include: [
          { 
            model: Schedule,
            include: [
              { model: Trainer, attributes: ['id', 'name'] },
              { model: Workout, attributes: ['id', 'title', 'price'] }
            ]
          }
        ],
        order: [['created_at', 'DESC']]
      });
      
      return res.status(200).json({
        success: true,
        data: bookings
      });
    } catch (error) {
      console.error('Ошибка при получении бронирований пользователя:', error);
      return res.status(500).json({
        success: false,
        message: 'Не удалось получить список бронирований пользователя'
      });
    }
  },
  
  // Получить бронирование по ID
  getBookingById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const booking = await Booking.findByPk(id, {
        include: [
          { 
            model: User, 
            attributes: ['id', 'name', 'email'] 
          },
          { 
            model: Schedule,
            include: [
              { model: Trainer, attributes: ['id', 'name'] },
              { model: Workout, attributes: ['id', 'title', 'price'] }
            ]
          }
        ]
      });
      
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Бронирование не найдено'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      console.error('Ошибка при получении бронирования:', error);
      return res.status(500).json({
        success: false,
        message: 'Не удалось получить данные бронирования'
      });
    }
  },
  
  // Создать новое бронирование
  createBooking: async (req: Request, res: Response) => {
    try {
      const { user_id, schedule_id, payment_status } = req.body;
      
      // Проверка обязательных полей
      if (!user_id || !schedule_id) {
        return res.status(400).json({
          success: false,
          message: 'Отсутствуют обязательные поля: пользователь или расписание'
        });
      }
      
      // Проверка существования пользователя
      const user = await User.findByPk(user_id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Указанный пользователь не найден'
        });
      }
      
      // Проверка существования записи в расписании
      const schedule = await Schedule.findByPk(schedule_id);
      if (!schedule) {
        return res.status(404).json({
          success: false,
          message: 'Указанная запись расписания не найдена'
        });
      }
      
      // Проверка наличия свободных мест
      if (schedule.available_slots <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Нет свободных мест на эту тренировку'
        });
      }
      
      // Создание нового бронирования
      const newBooking = await Booking.create({
        user_id,
        schedule_id,
        status: 'scheduled',
        payment_status: payment_status || 'pending'
      });
      
      // Уменьшаем количество доступных мест
      await schedule.update({
        available_slots: schedule.available_slots - 1
      });
      
      return res.status(201).json({
        success: true,
        data: newBooking,
        message: 'Бронирование успешно создано'
      });
    } catch (error) {
      console.error('Ошибка при создании бронирования:', error);
      return res.status(500).json({
        success: false,
        message: 'Не удалось создать бронирование'
      });
    }
  },
  
  // Обновить статус бронирования
  updateBookingStatus: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, payment_status } = req.body;
      
      if (!status && !payment_status) {
        return res.status(400).json({
          success: false,
          message: 'Необходимо указать статус или статус оплаты'
        });
      }
      
      const booking = await Booking.findByPk(id);
      
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Бронирование не найдено'
        });
      }
      
      // Если статус меняется на "отменено", и был "запланировано", увеличиваем количество доступных мест
      if (status === 'canceled' && booking.status === 'scheduled') {
        const schedule = await Schedule.findByPk(booking.schedule_id);
        if (schedule) {
          await schedule.update({
            available_slots: schedule.available_slots + 1
          });
        }
      }
      
      // Обновление статуса
      await booking.update({
        status: status !== undefined ? status : booking.status,
        payment_status: payment_status !== undefined ? payment_status : booking.payment_status
      });
      
      return res.status(200).json({
        success: true,
        data: booking,
        message: 'Статус бронирования успешно обновлен'
      });
    } catch (error) {
      console.error('Ошибка при обновлении статуса бронирования:', error);
      return res.status(500).json({
        success: false,
        message: 'Не удалось обновить статус бронирования'
      });
    }
  },
  
  // Отменить бронирование
  cancelBooking: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const booking = await Booking.findByPk(id);
      
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Бронирование не найдено'
        });
      }
      
      // Проверяем, что бронирование было в статусе "запланировано"
      if (booking.status === 'scheduled') {
        // Обновляем количество свободных мест
        const schedule = await Schedule.findByPk(booking.schedule_id);
        if (schedule) {
          await schedule.update({
            available_slots: schedule.available_slots + 1
          });
        }
        
        // Обновляем статус бронирования на "отменено"
        await booking.update({
          status: 'canceled'
        });
        
        return res.status(200).json({
          success: true,
          message: 'Бронирование успешно отменено'
        });
      } else {
        return res.status(400).json({
          success: false,
          message: `Невозможно отменить бронирование в статусе "${booking.status}"`
        });
      }
    } catch (error) {
      console.error('Ошибка при отмене бронирования:', error);
      return res.status(500).json({
        success: false,
        message: 'Не удалось отменить бронирование'
      });
    }
  }
}; 
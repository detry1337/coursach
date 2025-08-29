import { Request, Response } from 'express';
import { Schedule, Trainer, Workout } from '../models';

// Получить все записи расписания
export const getAllSchedules = async (req: Request, res: Response) => {
  try {
    const schedules = await Schedule.findAll({
      where: { is_active: true },
      include: [
        { model: Trainer, attributes: ['id', 'name', 'specialization'] },
        { model: Workout, attributes: ['id', 'title', 'duration', 'price'] }
      ],
      order: [['date', 'ASC'], ['time', 'ASC']]
    });
    
    return res.status(200).json({
      success: true,
      data: schedules
    });
  } catch (error) {
    console.error('Ошибка при получении расписания:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить расписание тренировок'
    });
  }
};

// Получить запись расписания по ID
export const getScheduleById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const schedule = await Schedule.findByPk(id, {
      include: [
        { model: Trainer, attributes: ['id', 'name', 'specialization'] },
        { model: Workout, attributes: ['id', 'title', 'duration', 'price'] }
      ]
    });
    
    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Запись расписания не найдена'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: schedule
    });
  } catch (error) {
    console.error('Ошибка при получении записи расписания:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить данные записи расписания'
    });
  }
};

// Создать новую запись расписания
export const createSchedule = async (req: Request, res: Response) => {
  try {
    const { trainer_id, workout_id, date, time, available_slots } = req.body;
    
    // Проверка обязательных полей
    if (!trainer_id || !workout_id || !date || !time || !available_slots) {
      return res.status(400).json({
        success: false,
        message: 'Отсутствуют обязательные поля'
      });
    }
    
    // Проверка существования тренера
    const trainer = await Trainer.findByPk(trainer_id);
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Указанный тренер не найден'
      });
    }
    
    // Проверка существования тренировки
    const workout = await Workout.findByPk(workout_id);
    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Указанная тренировка не найдена'
      });
    }
    
    // Создание новой записи в расписании
    const newSchedule = await Schedule.create({
      trainer_id,
      workout_id,
      date,
      time,
      available_slots,
      is_active: true
    });
    
    return res.status(201).json({
      success: true,
      data: newSchedule,
      message: 'Запись расписания успешно создана'
    });
  } catch (error) {
    console.error('Ошибка при создании записи расписания:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось создать запись расписания'
    });
  }
};

// Обновить запись расписания
export const updateSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { trainer_id, workout_id, date, time, available_slots, is_active } = req.body;
    
    // Поиск записи расписания
    const schedule = await Schedule.findByPk(id);
    
    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Запись расписания не найдена'
      });
    }
    
    // Если меняется тренер, проверяем его существование
    if (trainer_id && trainer_id !== schedule.trainer_id) {
      const trainer = await Trainer.findByPk(trainer_id);
      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: 'Указанный тренер не найден'
        });
      }
    }
    
    // Если меняется тренировка, проверяем её существование
    if (workout_id && workout_id !== schedule.workout_id) {
      const workout = await Workout.findByPk(workout_id);
      if (!workout) {
        return res.status(404).json({
          success: false,
          message: 'Указанная тренировка не найдена'
        });
      }
    }
    
    // Обновление данных
    await schedule.update({
      trainer_id: trainer_id !== undefined ? trainer_id : schedule.trainer_id,
      workout_id: workout_id !== undefined ? workout_id : schedule.workout_id,
      date: date !== undefined ? date : schedule.date,
      time: time !== undefined ? time : schedule.time,
      available_slots: available_slots !== undefined ? available_slots : schedule.available_slots,
      is_active: is_active !== undefined ? is_active : schedule.is_active
    });
    
    return res.status(200).json({
      success: true,
      data: schedule,
      message: 'Запись расписания успешно обновлена'
    });
  } catch (error) {
    console.error('Ошибка при обновлении записи расписания:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось обновить запись расписания'
    });
  }
};

// Удалить запись расписания (мягкое удаление)
export const deleteSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const schedule = await Schedule.findByPk(id);
    
    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Запись расписания не найдена'
      });
    }
    
    // Мягкое удаление
    await schedule.update({ is_active: false });
    
    return res.status(200).json({
      success: true,
      message: 'Запись расписания успешно удалена'
    });
  } catch (error) {
    console.error('Ошибка при удалении записи расписания:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось удалить запись расписания'
    });
  }
};

// Получить расписание на конкретную дату
export const getScheduleByDate = async (req: Request, res: Response) => {
  try {
    const { date } = req.params;
    
    const schedules = await Schedule.findAll({
      where: { date, is_active: true },
      include: [
        { model: Trainer, attributes: ['id', 'name', 'specialization'] },
        { model: Workout, attributes: ['id', 'title', 'duration', 'price'] }
      ],
      order: [['time', 'ASC']]
    });
    
    return res.status(200).json({
      success: true,
      data: schedules
    });
  } catch (error) {
    console.error('Ошибка при получении расписания на дату:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить расписание тренировок на указанную дату'
    });
  }
}; 
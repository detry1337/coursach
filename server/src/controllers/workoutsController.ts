import { Request, Response } from 'express';
import { Workout } from '../models';

// Получить все типы тренировок
export const getAllWorkouts = async (req: Request, res: Response) => {
  try {
    const workouts = await Workout.findAll({
      where: { is_active: true }
    });
    
    return res.status(200).json({
      success: true,
      data: workouts
    });
  } catch (error) {
    console.error('Ошибка при получении списка тренировок:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить список тренировок'
    });
  }
};

// Получить тренировку по ID
export const getWorkoutById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const workout = await Workout.findByPk(id);
    
    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Тренировка не найдена'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: workout
    });
  } catch (error) {
    console.error('Ошибка при получении тренировки:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить данные тренировки'
    });
  }
};

// Создать новую тренировку
export const createWorkout = async (req: Request, res: Response) => {
  try {
    const { 
      title, 
      description, 
      duration, 
      intensity, 
      category, 
      price, 
      max_participants 
    } = req.body;
    
    // Проверка обязательных полей
    if (!title || !category || !price) {
      return res.status(400).json({
        success: false,
        message: 'Отсутствуют обязательные поля: название, категория или цена'
      });
    }
    
    // Создание новой тренировки
    const newWorkout = await Workout.create({
      title,
      description: description || '',
      duration: duration || 60,
      intensity: intensity || 'средний',
      category,
      price,
      max_participants: max_participants || 10,
      is_active: true
    });
    
    return res.status(201).json({
      success: true,
      data: newWorkout,
      message: 'Тренировка успешно создана'
    });
  } catch (error) {
    console.error('Ошибка при создании тренировки:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось создать тренировку'
    });
  }
};

// Обновить тренировку
export const updateWorkout = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      title, 
      description, 
      duration, 
      intensity, 
      category, 
      price, 
      max_participants,
      is_active
    } = req.body;
    
    // Поиск тренировки
    const workout = await Workout.findByPk(id);
    
    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Тренировка не найдена'
      });
    }
    
    // Обновление данных
    await workout.update({
      title: title !== undefined ? title : workout.title,
      description: description !== undefined ? description : workout.description,
      duration: duration !== undefined ? duration : workout.duration,
      intensity: intensity !== undefined ? intensity : workout.intensity,
      category: category !== undefined ? category : workout.category,
      price: price !== undefined ? price : workout.price,
      max_participants: max_participants !== undefined ? max_participants : workout.max_participants,
      is_active: is_active !== undefined ? is_active : workout.is_active
    });
    
    return res.status(200).json({
      success: true,
      data: workout,
      message: 'Данные тренировки успешно обновлены'
    });
  } catch (error) {
    console.error('Ошибка при обновлении данных тренировки:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось обновить данные тренировки'
    });
  }
};

// Удалить тренировку (мягкое удаление)
export const deleteWorkout = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const workout = await Workout.findByPk(id);
    
    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Тренировка не найдена'
      });
    }
    
    // Мягкое удаление (установка is_active = false)
    await workout.update({ is_active: false });
    
    return res.status(200).json({
      success: true,
      message: 'Тренировка успешно удалена'
    });
  } catch (error) {
    console.error('Ошибка при удалении тренировки:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось удалить тренировку'
    });
  }
}; 
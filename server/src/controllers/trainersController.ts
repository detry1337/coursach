import { Request, Response } from 'express';
import { Trainer } from '../models';

// Получить всех тренеров
export const getAllTrainers = async (req: Request, res: Response) => {
  try {
    const trainers = await Trainer.findAll({
      where: { is_active: true }
    });
    
    return res.status(200).json({
      success: true,
      data: trainers
    });
  } catch (error) {
    console.error('Ошибка при получении списка тренеров:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить список тренеров'
    });
  }
};

// Получить одного тренера
export const getTrainerById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const trainer = await Trainer.findByPk(id);
    
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Тренер не найден'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: trainer
    });
  } catch (error) {
    console.error('Ошибка при получении тренера:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось получить данные тренера'
    });
  }
};

// Создать нового тренера
export const createTrainer = async (req: Request, res: Response) => {
  try {
    const { name, specialization, experience, description, photo_url, rating } = req.body;
    
    // Проверка наличия обязательных полей
    if (!name || !specialization || !experience) {
      return res.status(400).json({
        success: false,
        message: 'Отсутствуют обязательные поля: имя, специализация или опыт'
      });
    }
    
    // Создание нового тренера
    const newTrainer = await Trainer.create({
      name,
      specialization,
      experience,
      description: description || '',
      photo_url: photo_url || null,
      rating: rating || 0,
      is_active: true
    });
    
    return res.status(201).json({
      success: true,
      data: newTrainer,
      message: 'Тренер успешно создан'
    });
  } catch (error) {
    console.error('Ошибка при создании тренера:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось создать тренера'
    });
  }
};

// Обновить данные тренера
export const updateTrainer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, specialization, experience, description, photo_url, rating, is_active } = req.body;
    
    // Поиск тренера
    const trainer = await Trainer.findByPk(id);
    
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Тренер не найден'
      });
    }
    
    // Обновление данных
    await trainer.update({
      name: name !== undefined ? name : trainer.name,
      specialization: specialization !== undefined ? specialization : trainer.specialization,
      experience: experience !== undefined ? experience : trainer.experience,
      description: description !== undefined ? description : trainer.description,
      photo_url: photo_url !== undefined ? photo_url : trainer.photo_url,
      rating: rating !== undefined ? rating : trainer.rating,
      is_active: is_active !== undefined ? is_active : trainer.is_active
    });
    
    return res.status(200).json({
      success: true,
      data: trainer,
      message: 'Данные тренера успешно обновлены'
    });
  } catch (error) {
    console.error('Ошибка при обновлении данных тренера:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось обновить данные тренера'
    });
  }
};

// Удалить тренера (мягкое удаление)
export const deleteTrainer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const trainer = await Trainer.findByPk(id);
    
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Тренер не найден'
      });
    }
    
    // Мягкое удаление (установка is_active = false)
    await trainer.update({ is_active: false });
    
    return res.status(200).json({
      success: true,
      message: 'Тренер успешно удален'
    });
  } catch (error) {
    console.error('Ошибка при удалении тренера:', error);
    return res.status(500).json({
      success: false,
      message: 'Не удалось удалить тренера'
    });
  }
}; 
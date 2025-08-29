import express from 'express';
import { Request, Response } from 'express';

const router = express.Router();

// Получить всех пользователей
router.get('/', async (req: Request, res: Response) => {
  try {
    res.status(200).json({ message: 'Список пользователей получен успешно' });
  } catch (error) {
    console.error('Ошибка при получении пользователей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить пользователя по ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    res.status(200).json({ message: `Пользователь с ID ${userId} получен успешно` });
  } catch (error) {
    console.error('Ошибка при получении пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router; 
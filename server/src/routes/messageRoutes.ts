import express from 'express';
import { Request, Response } from 'express';

const router = express.Router();

// Получить все сообщения
router.get('/', async (req: Request, res: Response) => {
  try {
    res.status(200).json({ message: 'Список сообщений получен успешно' });
  } catch (error) {
    console.error('Ошибка при получении сообщений:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить сообщение по ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const messageId = req.params.id;
    res.status(200).json({ message: `Сообщение с ID ${messageId} получено успешно` });
  } catch (error) {
    console.error('Ошибка при получении сообщения:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router; 
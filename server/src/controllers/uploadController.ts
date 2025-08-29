import { Request, Response } from 'express';

// Загрузка изображения
export const uploadImage = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ message: 'Файл не был загружен' });
    }

    // Формируем URL для загруженного изображения
    const imageUrl = `/uploads/${file.filename}`;
    
    res.status(201).json({ 
      message: 'Изображение успешно загружено',
      imageUrl
    });
  } catch (error) {
    console.error('Ошибка при загрузке изображения:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
}; 
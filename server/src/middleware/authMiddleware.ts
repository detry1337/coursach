import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Расширенный интерфейс Request с полем user
export interface AuthRequest extends Request {
  user?: {
    id: number;
    role?: string;
  };
}

// Middleware для проверки авторизации
export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Получение токена из заголовка Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Требуется авторизация' 
      });
    }
    
    // Извлечение токена
    const token = authHeader.split(' ')[1];
    
    // Проверка токена
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret') as { id: number, role: string };
    
    // Добавление данных пользователя в запрос
    req.user = {
      id: decoded.id,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    console.error('Ошибка аутентификации:', error);
    return res.status(401).json({ 
      success: false, 
      message: 'Неверный токен авторизации' 
    });
  }
}; 
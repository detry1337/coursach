import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';

// Middleware для проверки прав администратора
export const adminMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Проверка наличия пользователя в запросе
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Требуется авторизация' 
      });
    }
    
    // Проверка роли пользователя
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Доступ запрещён. Требуются права администратора.' 
      });
    }
    
    next();
  } catch (error) {
    console.error('Ошибка при проверке прав администратора:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Ошибка сервера при проверке прав' 
    });
  }
}; 
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwtUtils';

// Расширяем интерфейс Request, чтобы включить пользовательские данные
export interface CustomRequest extends Request {
  user?: {
    id: number;
    role: string;
  };
}

export const authMiddleware = (req: CustomRequest, res: Response, next: NextFunction): void => {
  try {
    console.log('[AuthMiddleware] Проверка авторизации');
    
    const authHeader = req.header('Authorization');
    console.log('[AuthMiddleware] Authorization заголовок:', authHeader || 'отсутствует');
    
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      console.log('[AuthMiddleware] Ошибка: токен отсутствует');
      res.status(401).json({ message: 'Требуется авторизация' });
      return;
    }

    console.log('[AuthMiddleware] Верификация токена');
    const decoded = verifyToken(token);
    
    if (!decoded) {
      console.log('[AuthMiddleware] Ошибка: токен недействителен');
      res.status(401).json({ message: 'Невалидный токен' });
      return;
    }

    console.log('[AuthMiddleware] Токен успешно верифицирован:', decoded);
    req.user = {
      id: decoded.id,
      role: decoded.role
    };
    
    console.log('[AuthMiddleware] Пользователь добавлен к запросу:', req.user);
    next();
  } catch (error) {
    console.error('[AuthMiddleware] Ошибка авторизации:', error);
    res.status(401).json({ message: 'Ошибка авторизации' });
  }
};

export const adminAuth = (req: CustomRequest, res: Response, next: NextFunction): void => {
  try {
    console.log('[AdminAuth] Проверка прав администратора');
    console.log('[AdminAuth] Роль пользователя:', req.user?.role);
    
    if (req.user?.role !== 'admin') {
      console.log('[AdminAuth] Ошибка: отказано в доступе, не администратор');
      res.status(403).json({ message: 'Доступ запрещен. Требуются права администратора' });
      return;
    }
    
    console.log('[AdminAuth] Доступ разрешен, пользователь - администратор');
    next();
  } catch (error) {
    console.error('[AdminAuth] Ошибка проверки прав:', error);
    res.status(403).json({ message: 'Ошибка доступа' });
  }
}; 
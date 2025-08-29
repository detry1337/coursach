import { Request, Response, NextFunction } from 'express';

interface CustomRequest extends Request {
  user?: {
    id: number;
    role: string;
  };
}

export const adminMiddleware = (req: CustomRequest, res: Response, next: NextFunction): void => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ message: 'Доступ запрещен. Требуются права администратора' });
      return;
    }
    next();
  } catch (error) {
    res.status(403).json({ message: 'Ошибка доступа' });
  }
}; 
import express, { Router, Request, Response, RequestHandler } from 'express';
import { SubscriptionModel } from '../models/Subscription';
import { authMiddleware, AuthRequest } from '../middleware/authMiddleware';
import { adminMiddleware } from '../middleware/adminMiddleware';

const router: Router = express.Router();

// Получение своего абонемента (для авторизованных пользователей)
router.get('/my', authMiddleware as RequestHandler, (async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      res.status(401).json({ 
        success: false, 
        message: 'Пользователь не авторизован' 
      });
      return;
    }
    
    try {
      const subscription = await SubscriptionModel.getByUserId(userId);
      res.json({ 
        success: true, 
        data: subscription 
      });
    } catch (error) {
      console.error('Ошибка при получении абонемента:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Ошибка при получении абонемента' 
      });
    }
  } catch (error) {
    console.error('Ошибка при получении абонемента:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Ошибка при получении абонемента' 
    });
  }
}) as RequestHandler);

// Получение всех абонементов (только для админов)
router.get('/', 
  authMiddleware as RequestHandler, 
  adminMiddleware as RequestHandler, 
  (async (req: AuthRequest, res: Response) => {
    try {
      const limit = Number(req.query.limit) || 20;
      const offset = Number(req.query.offset) || 0;
      
      try {
        const subscriptions = await SubscriptionModel.getAll(limit, offset);
        res.json({
          success: true,
          data: subscriptions
        });
      } catch (error) {
        console.error('Ошибка при получении всех абонементов:', error);
        res.status(500).json({
          success: false,
          message: 'Ошибка при получении всех абонементов'
        });
      }
    } catch (error) {
      console.error('Ошибка при получении всех абонементов:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при получении всех абонементов'
      });
    }
  }) as RequestHandler
);

// Создание нового абонемента (для пользователя)
router.post('/', authMiddleware as RequestHandler, (async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован'
      });
      return;
    }
    
    const { type, startDate, endDate, price } = req.body;
    
    // Проверка обязательных полей
    if (!type || !startDate || !endDate || !price) {
      res.status(400).json({
        success: false,
        message: 'Не указаны все обязательные поля (type, startDate, endDate, price)'
      });
      return;
    }
    
    try {
      const subscription = await SubscriptionModel.create(
        userId,
        type,
        new Date(startDate),
        new Date(endDate),
        price
      );
      
      res.status(201).json({
        success: true,
        data: subscription
      });
    } catch (error) {
      console.error('Ошибка при создании абонемента:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при создании абонемента'
      });
    }
  } catch (error) {
    console.error('Ошибка при создании абонемента:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при создании абонемента'
    });
  }
}) as RequestHandler);

// Создание абонемента админом для пользователя
router.post('/admin', 
  authMiddleware as RequestHandler, 
  adminMiddleware as RequestHandler, 
  (async (req: AuthRequest, res: Response) => {
    try {
      const { userId, type, startDate, endDate, price } = req.body;
      
      // Проверка обязательных полей
      if (!userId || !type || !startDate || !endDate || !price) {
        res.status(400).json({
          success: false,
          message: 'Не указаны все обязательные поля (userId, type, startDate, endDate, price)'
        });
        return;
      }
      
      try {
        const subscription = await SubscriptionModel.create(
          userId,
          type,
          new Date(startDate),
          new Date(endDate),
          price
        );
        
        res.status(201).json({
          success: true,
          data: subscription
        });
      } catch (error) {
        console.error('Ошибка при создании абонемента админом:', error);
        res.status(500).json({
          success: false,
          message: 'Ошибка при создании абонемента админом'
        });
      }
    } catch (error) {
      console.error('Ошибка при создании абонемента админом:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при создании абонемента админом'
      });
    }
  }) as RequestHandler
);

// Обновление статуса абонемента
router.patch('/:id/status', 
  authMiddleware as RequestHandler, 
  adminMiddleware as RequestHandler, 
  (async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status) {
        res.status(400).json({
          success: false,
          message: 'Статус не указан'
        });
        return;
      }
      
      // Проверка валидности статуса
      if (!['active', 'expired', 'cancelled'].includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Недопустимый статус. Допустимые значения: active, expired, cancelled'
        });
        return;
      }
      
      try {
        const subscription = await SubscriptionModel.updateStatus(Number(id), status);
        
        if (!subscription) {
          res.status(404).json({
            success: false,
            message: 'Абонемент не найден'
          });
          return;
        }
        
        res.json({
          success: true,
          data: subscription
        });
      } catch (error) {
        console.error('Ошибка при обновлении статуса абонемента:', error);
        res.status(500).json({
          success: false,
          message: 'Ошибка при обновлении статуса абонемента'
        });
      }
    } catch (error) {
      console.error('Ошибка при обновлении статуса абонемента:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при обновлении статуса абонемента'
      });
    }
  }) as RequestHandler
);

export default router; 
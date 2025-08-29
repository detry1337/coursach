import { Pool } from 'pg';
import { pool } from '../index';

export interface Subscription {
  id: number;
  user_id: number;
  type: string;        // тип абонемента: 'standard', 'premium', 'vip'
  status: string;      // статус: 'active', 'expired', 'cancelled'
  start_date: Date;
  end_date: Date;
  price: number;
  created_at: Date;
  updated_at: Date;
}

// Массив для хранения абонементов в мок-режиме
export const mockSubscriptions: Subscription[] = [];
let mockSubscriptionId = 1;

export const SubscriptionModel = {
  // Создание нового абонемента
  async create(userId: number, type: string, startDate: Date, endDate: Date, price: number): Promise<Subscription> {
    try {
      const query = `
        INSERT INTO subscriptions (user_id, type, status, start_date, end_date, price, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        RETURNING *
      `;
      
      const values = [userId, type, 'active', startDate, endDate, price];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      console.error('Ошибка при создании абонемента в БД:', error);
      
      // Мок-режим, если БД недоступна
      const newSubscription: Subscription = {
        id: mockSubscriptionId++,
        user_id: userId,
        type,
        status: 'active',
        start_date: startDate,
        end_date: endDate,
        price,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockSubscriptions.push(newSubscription);
      return newSubscription;
    }
  },
  
  // Получение абонемента пользователя
  async getByUserId(userId: number): Promise<Subscription | null> {
    try {
      const query = `
        SELECT * FROM subscriptions 
        WHERE user_id = $1 
        ORDER BY created_at DESC 
        LIMIT 1
      `;
      
      const result = await pool.query(query, [userId]);
      
      if (result.rows.length > 0) {
        return result.rows[0];
      }
      
      return null;
    } catch (error) {
      console.error('Ошибка при получении абонемента из БД:', error);
      
      // Мок-режим
      const subscription = mockSubscriptions.find(s => s.user_id === userId);
      return subscription || null;
    }
  },
  
  // Получение всех абонементов
  async getAll(limit: number = 20, offset: number = 0): Promise<Subscription[]> {
    try {
      const query = `
        SELECT s.*, u.name, u.email 
        FROM subscriptions s
        JOIN users u ON s.user_id = u.id
        ORDER BY s.created_at DESC
        LIMIT $1 OFFSET $2
      `;
      
      const result = await pool.query(query, [limit, offset]);
      return result.rows;
    } catch (error) {
      console.error('Ошибка при получении всех абонементов из БД:', error);
      
      // Мок-режим
      return mockSubscriptions.slice(offset, offset + limit);
    }
  },
  
  // Обновление статуса абонемента
  async updateStatus(id: number, status: string): Promise<Subscription | null> {
    try {
      const query = `
        UPDATE subscriptions 
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await pool.query(query, [status, id]);
      
      if (result.rows.length > 0) {
        return result.rows[0];
      }
      
      return null;
    } catch (error) {
      console.error('Ошибка при обновлении статуса абонемента в БД:', error);
      
      // Мок-режим
      const index = mockSubscriptions.findIndex(s => s.id === id);
      if (index !== -1) {
        mockSubscriptions[index].status = status;
        mockSubscriptions[index].updated_at = new Date();
        return mockSubscriptions[index];
      }
      
      return null;
    }
  }
}; 
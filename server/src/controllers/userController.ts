import { Request, Response } from 'express';
import { pool } from '../index';
import fs from 'fs';
import path from 'path';

// Получение профиля пользователя
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    
    const result = await pool.query(
      'SELECT id, name, email, role, avatar, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка при получении профиля:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обновление профиля пользователя
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { name, email } = req.body;

    // Проверка наличия обязательных полей
    if (!name && !email) {
      return res.status(400).json({ message: 'Не указаны данные для обновления' });
    }

    // Проверка на существование пользователя с таким же email
    if (email) {
      const emailExists = await pool.query(
        'SELECT * FROM users WHERE email = $1 AND id != $2',
        [email, userId]
      );
      
      if (emailExists.rows.length > 0) {
        return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
      }
    }

    // Обновление данных пользователя
    let query = 'UPDATE users SET ';
    const values = [];
    let paramCounter = 1;

    if (name) {
      query += `name = $${paramCounter}, `;
      values.push(name);
      paramCounter++;
    }

    if (email) {
      query += `email = $${paramCounter}, `;
      values.push(email);
      paramCounter++;
    }

    // Удаление последней запятой и пробела
    query = query.slice(0, -2);
    query += ` WHERE id = $${paramCounter} RETURNING id, name, email, role, avatar`;
    values.push(userId);

    const result = await pool.query(query, values);

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка при обновлении профиля:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обновление аватара пользователя
export const updateUserAvatar = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'Изображение не загружено' });
    }

    // Получаем текущий аватар пользователя для удаления старого файла
    const currentUser = await pool.query('SELECT avatar FROM users WHERE id = $1', [userId]);
    
    if (currentUser.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    const currentAvatar = currentUser.rows[0].avatar;

    // Если есть старый аватар, удаляем его
    if (currentAvatar) {
      const oldAvatarPath = path.join(__dirname, '../..', currentAvatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // Формируем путь к новому аватару
    const avatarUrl = `/uploads/${file.filename}`;

    // Обновляем аватар пользователя в базе данных
    const result = await pool.query(
      'UPDATE users SET avatar = $1 WHERE id = $2 RETURNING id, name, email, role, avatar',
      [avatarUrl, userId]
    );

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка при обновлении аватара:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение списка пользователей (только для админа)
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;

    // Запрос на получение пользователей с пагинацией
    const users = await pool.query(
      'SELECT id, name, email, role, avatar, created_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    // Запрос на получение общего количества пользователей
    const totalUsers = await pool.query('SELECT COUNT(*) FROM users');

    res.status(200).json({
      users: users.rows,
      pagination: {
        total: parseInt(totalUsers.rows[0].count),
        currentPage: page,
        totalPages: Math.ceil(parseInt(totalUsers.rows[0].count) / limit),
        limit
      }
    });
  } catch (error) {
    console.error('Ошибка при получении списка пользователей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
}; 
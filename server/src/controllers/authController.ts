import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../index';
import { generateToken } from '../utils/jwtUtils';
import { sendEmail, getWelcomeEmailTemplate } from '../utils/emailUtils';
import { CustomRequest } from '../middlewares/authMiddleware';
import fs from 'fs';
import path from 'path';

// Путь к файлу для хранения мок-пользователей
const MOCK_USERS_FILE = path.join(__dirname, '../data/mockUsers.json');

// Создаем директорию для данных, если она не существует
try {
  if (!fs.existsSync(path.join(__dirname, '../data'))) {
    fs.mkdirSync(path.join(__dirname, '../data'), { recursive: true });
  }
} catch (err) {
  console.error('Ошибка при создании директории для хранения данных:', err);
}

// Загрузка сохраненных мок-пользователей из файла
let mockUsers: any[] = [];
let mockUserId = 1;

try {
  if (fs.existsSync(MOCK_USERS_FILE)) {
    const data = fs.readFileSync(MOCK_USERS_FILE, 'utf8');
    const savedData = JSON.parse(data);
    mockUsers = savedData.users || [];
    mockUserId = savedData.nextId || 1;
    console.log(`Загружено ${mockUsers.length} мок-пользователей из файла`);
  }
} catch (err) {
  console.error('Ошибка при загрузке мок-пользователей из файла:', err);
}

// Функция для сохранения мок-пользователей в файл
const saveMockUsers = () => {
  try {
    const data = JSON.stringify({
      users: mockUsers,
      nextId: mockUserId
    }, null, 2);
    fs.writeFileSync(MOCK_USERS_FILE, data, 'utf8');
    console.log(`Сохранено ${mockUsers.length} мок-пользователей в файл`);
  } catch (err) {
    console.error('Ошибка при сохранении мок-пользователей в файл:', err);
  }
};

// Упрощенная регистрация для тестирования (без хеширования пароля)
export const register = async (req: Request, res: Response) => {
  try {
    console.log('[Register] Начало обработки запроса регистрации');
    const { name, email, password } = req.body;
    console.log('[Register] Получены данные:', { name, email, passwordLength: password?.length });

    // Проверка наличия обязательных полей
    if (!name || !email || !password) {
      console.log('[Register] Ошибка: отсутствуют обязательные поля');
      return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
    }

    // Дополнительная проверка формата email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('[Register] Ошибка: неверный формат email:', email);
      return res.status(400).json({ message: 'Неверный формат email' });
    }

    // Дополнительная проверка длины пароля
    if (password.length < 6) {
      console.log('[Register] Ошибка: пароль слишком короткий');
      return res.status(400).json({ message: 'Пароль должен содержать не менее 6 символов' });
    }

    try {
    console.log('[Register] Проверка существования пользователя');
      // Проверка на существование пользователя в БД (нечувствительно к регистру)
    const userExists = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (userExists.rows.length > 0) {
      console.log('[Register] Ошибка: пользователь с таким email уже существует');
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
    }

    // Детальное логирование
    console.log('[Register] Email не найден в БД, продолжаем регистрацию');

    // Пропускаем хеширование для тестирования (простой пароль для теста)
    const simplePassword = password;
    console.log('[Register] Пропускаем хеширование пароля для тестирования');

    console.log('[Register] Создание пользователя в БД');
    // Создание пользователя с нехешированным паролем (только для тестирования!)
    const newUser = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, role',
      [name, email, simplePassword]
    );
      console.log('[Register] Пользователь успешно создан в БД');

    console.log('[Register] Генерация JWT токена');
    // Генерация JWT токена
    const token = generateToken(newUser.rows[0].id, newUser.rows[0].role);
    console.log('[Register] JWT токен успешно сгенерирован');

    console.log('[Register] Отправка ответа клиенту');
    // Отправка ответа
    res.status(201).json({
      user: {
        id: newUser.rows[0].id,
        name: newUser.rows[0].name,
        email: newUser.rows[0].email,
        role: newUser.rows[0].role
      },
      token
    });
    console.log('[Register] Ответ успешно отправлен');

    } catch (dbError) {
      console.log('[Register] Ошибка работы с БД, использую мок-режим:', dbError);
      // Режим без базы данных (мок)
      
      console.log('[Register] Переключение на мок-режим. Текущие пользователи:', 
        mockUsers.map(u => ({ id: u.id, email: u.email.toLowerCase() })));
      console.log('[Register] Проверяемый email (нижний регистр):', email.toLowerCase());
      
      // Проверка на существование пользователя в мок-хранилище
      const existingUser = mockUsers.find(user => user.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        console.log('[Register] Ошибка: пользователь с таким email уже существует в моке');
        return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
      }
      
      console.log('[Register] Email не найден в мок-хранилище, продолжаем регистрацию');
      
      // Создание пользователя в мок-хранилище
      const newMockUser = {
        id: mockUserId++,
        name,
        email,
        password, // в реальном приложении должен быть захеширован
        role: 'user',
        created_at: new Date()
      };
      
      mockUsers.push(newMockUser);
      console.log('[Register] Пользователь успешно создан в мок-хранилище');
      
      // Сохраняем обновленное мок-хранилище в файл
      saveMockUsers();
      
      // Генерация JWT токена
      const token = generateToken(newMockUser.id, newMockUser.role);
      console.log('[Register] JWT токен успешно сгенерирован для мок-пользователя');
      
      // Отправка ответа
      res.status(201).json({
        user: {
          id: newMockUser.id,
          name: newMockUser.name,
          email: newMockUser.email,
          role: newMockUser.role
        },
        token
      });
      console.log('[Register] Ответ успешно отправлен для мок-пользователя');
    }
  } catch (error) {
    console.error('[Register] Ошибка при регистрации:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Авторизация пользователя
export const login = async (req: Request, res: Response) => {
  try {
    console.log('[Login] Начало обработки запроса авторизации');
    const { email, password } = req.body;
    console.log('[Login] Получены данные:', { email, passwordLength: password?.length });

    // Проверка наличия обязательных полей
    if (!email || !password) {
      console.log('[Login] Ошибка: отсутствуют обязательные поля');
      return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
    }

    try {
      console.log('[Login] Поиск пользователя в БД');
      // Поиск пользователя в БД (нечувствительно к регистру)
      const user = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
      if (user.rows.length === 0) {
        console.log('[Login] Ошибка: пользователь не найден в БД');
        return res.status(400).json({ message: 'Неверный email или пароль' });
      }

      console.log('[Login] Пользователь найден в БД, проверка пароля');
      // Упрощенная проверка пароля для демо (в реальном приложении нужен bcrypt.compare)
      // const isPasswordValid = await bcrypt.compare(password, user.rows[0].password);
      const isPasswordValid = password === user.rows[0].password;
      if (!isPasswordValid) {
        console.log('[Login] Ошибка: неверный пароль');
        return res.status(400).json({ message: 'Неверный email или пароль' });
      }

      console.log('[Login] Генерация JWT токена');
      // Генерация JWT токена
      const token = generateToken(user.rows[0].id, user.rows[0].role);

      console.log('[Login] Отправка ответа клиенту');
      // Отправка ответа
      res.status(200).json({
        user: {
          id: user.rows[0].id,
          name: user.rows[0].name,
          email: user.rows[0].email,
          role: user.rows[0].role,
          avatar: user.rows[0].avatar
        },
        token
      });
      console.log('[Login] Ответ успешно отправлен');
    } catch (dbError) {
      console.log('[Login] Ошибка работы с БД, использую мок-режим:', dbError);
      
      // Поиск пользователя в мок-хранилище
      console.log('[Login] Поиск пользователя в мок-хранилище. Текущие пользователи:', 
        mockUsers.map(u => ({ id: u.id, email: u.email, emailLower: u.email.toLowerCase() })));
      console.log('[Login] Проверяемый email (нижний регистр):', email.toLowerCase());
      
      const mockUser = mockUsers.find(user => user.email.toLowerCase() === email.toLowerCase());
      if (!mockUser) {
        console.log('[Login] Ошибка: пользователь не найден в мок-хранилище');
        return res.status(400).json({ message: 'Неверный email или пароль' });
      }
      
      console.log('[Login] Пользователь найден в мок-хранилище:', { id: mockUser.id, email: mockUser.email });
      console.log('[Login] Проверка пароля. Введенный пароль:', password, ', Сохраненный пароль:', mockUser.password);
      
      // Проверка пароля (для мок-режима простое сравнение)
      if (mockUser.password !== password) {
        console.log('[Login] Ошибка: неверный пароль');
        return res.status(400).json({ message: 'Неверный email или пароль' });
      }
      
      console.log('[Login] Пароль верный, генерация JWT токена');
      // Генерация JWT токена
      const token = generateToken(mockUser.id, mockUser.role);
      
      console.log('[Login] Отправка ответа клиенту');
      // Отправка ответа
      res.status(200).json({
        user: {
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
          role: mockUser.role,
          avatar: mockUser.avatar
        },
        token
      });
      console.log('[Login] Ответ успешно отправлен');
    }
  } catch (error) {
    console.error('[Login] Ошибка при авторизации:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение данных текущего пользователя
export const getMe = async (req: CustomRequest, res: Response) => {
  try {
    console.log('[GetMe] Запрос на получение данных пользователя');
    
    if (!req.user) {
      console.log('[GetMe] Ошибка: объект пользователя отсутствует в запросе');
      return res.status(401).json({ message: 'Требуется авторизация' });
    }

    console.log('[GetMe] Данные пользователя из токена:', req.user);
    const userId = req.user.id; // Сохраняем id в переменную, чтобы TypeScript не жаловался на undefined

    try {
      console.log('[GetMe] Поиск пользователя в БД по id:', userId);
      // Поиск пользователя в БД
      const user = await pool.query(
        'SELECT id, name, email, role, avatar, phone FROM users WHERE id = $1',
        [userId]
      );
    
      if (user.rows.length === 0) {
        console.log('[GetMe] Ошибка: пользователь не найден в БД');
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      console.log('[GetMe] Пользователь найден в БД, отправляем данные');
      res.status(200).json(user.rows[0]);
    } catch (dbError) {
      console.log('[GetMe] Ошибка работы с БД, использую мок-режим:', dbError);
      
      // Приводим id к числу для правильного сравнения (если id пришел как строка)
      const numericUserId = Number(userId);
      console.log('[GetMe] Поиск пользователя в мок-хранилище по id:', numericUserId);
      console.log('[GetMe] Текущие пользователи в мок-хранилище:', mockUsers);
      
      // Поиск пользователя в мок-хранилище с учетом возможных различий в типах
      const mockUser = mockUsers.find(user => user.id === numericUserId || user.id === userId);
      
      if (!mockUser) {
        console.log('[GetMe] Ошибка: пользователь не найден в мок-хранилище');
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
      
      console.log('[GetMe] Пользователь найден в мок-хранилище:', { id: mockUser.id, email: mockUser.email });
      
      // Отправка данных пользователя без пароля
      const { password, ...userWithoutPassword } = mockUser;
      console.log('[GetMe] Отправляем данные пользователя:', userWithoutPassword);
      res.status(200).json(userWithoutPassword);
    }
  } catch (error) {
    console.error('[GetMe] Ошибка при получении данных пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
}; 
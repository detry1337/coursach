import request from 'supertest';
import app from '../index';
import { pool } from '../index';

// Функция для очистки тестовой базы данных
const clearTestDb = async () => {
  try {
    await pool.query('DELETE FROM users WHERE email = $1', ['test@example.com']);
  } catch (error) {
    console.error('Ошибка при очистке тестовой базы данных:', error);
  }
};

describe('Auth API', () => {
  // Очистка базы данных перед запуском тестов
  beforeAll(async () => {
    await clearTestDb();
  });

  // Очистка базы данных после запуска тестов
  afterAll(async () => {
    await clearTestDb();
    await pool.end();
  });

  let authToken: string;
  
  // Тесты для регистрации
  describe('POST /api/auth/register', () => {
    it('должен зарегистрировать нового пользователя', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('user');
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user).toHaveProperty('name', 'Test User');
      expect(res.body.user).toHaveProperty('email', 'test@example.com');
      expect(res.body.user).toHaveProperty('role', 'user');
      
      // Сохраняем токен для использования в других тестах
      authToken = res.body.token;
    });

    it('должен вернуть ошибку при попытке зарегистрироваться с существующим email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Another User',
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Пользователь с таким email уже существует');
    });

    it('должен вернуть ошибку при отсутствии обязательных полей', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com'
          // password отсутствует
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Все поля обязательны для заполнения');
    });
  });

  // Тесты для авторизации
  describe('POST /api/auth/login', () => {
    it('должен авторизовать пользователя с правильными учетными данными', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('user');
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user).toHaveProperty('name', 'Test User');
      expect(res.body.user).toHaveProperty('email', 'test@example.com');
      expect(res.body.user).toHaveProperty('role', 'user');
    });

    it('должен вернуть ошибку при неверном пароле', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Неверный email или пароль');
    });

    it('должен вернуть ошибку при неверном email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Неверный email или пароль');
    });
  });

  // Тесты для получения данных текущего пользователя
  describe('GET /api/auth/me', () => {
    it('должен вернуть данные авторизованного пользователя', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('name', 'Test User');
      expect(res.body).toHaveProperty('email', 'test@example.com');
      expect(res.body).toHaveProperty('role', 'user');
    });

    it('должен вернуть ошибку для неавторизованного запроса', async () => {
      const res = await request(app)
        .get('/api/auth/me');

      expect(res.statusCode).toEqual(401);
      expect(res.body).toHaveProperty('message', 'Требуется авторизация');
    });

    it('должен вернуть ошибку для запроса с недействительным токеном', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.statusCode).toEqual(401);
      expect(res.body).toHaveProperty('message', 'Невалидный токен');
    });
  });
}); 
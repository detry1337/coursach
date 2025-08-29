import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import morgan from 'morgan';
import helmet from 'helmet';
import { Pool } from 'pg';
import authRouter from './routes/auth';
import userRouter from './routes/user';
import messageRouter from './routes/message';
import uploadRouter from './routes/upload';
import bookingsRoutes from './routes/bookingsRoutes';
import subscriptionRoutes from './routes/subscriptionRoutes';

// Загрузка переменных окружения
dotenv.config();

// Создание экземпляра приложения
const app = express();

// Настройка порта
const PORT = process.env.PORT || 5001;

// Подключение к базе данных PostgreSQL (с опцией timeout)
export const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'fitness_club',
  connectionTimeoutMillis: 5000, // 5 секунд на попытку подключения
  idleTimeoutMillis: 10000,      // 10 секунд ожидания перед завершением соединения
  max: 20                        // максимальное количество клиентов в пуле
});

// Настройка CORS
const corsOptions = {
  origin: '*', // Разрешаем запросы с любого источника (для разработки)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

// Обработка тестового запроса для проверки состояния сервера
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'UP', message: 'Server is running', timestamp: new Date().toISOString() });
});

// Маршруты
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/messages', messageRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Обслуживание статических файлов в production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/build/index.html'));
  });
}

// Запуск сервера
const server = app.listen(PORT, async () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  
  // Проверка подключения к базе данных
  try {
    const client = await pool.connect();
    console.log('Успешное подключение к базе данных PostgreSQL');
    client.release();
  } catch (err) {
    console.log('Предупреждение: Не удалось подключиться к базе данных PostgreSQL');
    console.log('Приложение работает в режиме без базы данных. Некоторые функции могут быть недоступны.');
    console.log('Убедитесь, что PostgreSQL установлен и запущен на порту 5432');
  }
});

// Обработка необработанных исключений
process.on('uncaughtException', (error) => {
  console.error('Необработанное исключение:', error);
});

// Обработка необработанных отклонений промисов
process.on('unhandledRejection', (reason, promise) => {
  console.error('Необработанное отклонение промиса:', reason);
});

export default app; 
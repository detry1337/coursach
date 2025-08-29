-- Создание базы данных
CREATE DATABASE fitness_club;

-- Подключение к базе данных
\c fitness_club;

-- Создание таблицы пользователей
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  avatar VARCHAR(255),
  phone VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы тренеров (расширение таблицы пользователей)
CREATE TABLE trainers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  position VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы тренировок
CREATE TABLE workouts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(255),
  price DECIMAL(10, 2) NOT NULL,
  duration INTEGER NOT NULL,
  level VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы специализаций тренеров (связь тренеров и тренировок)
CREATE TABLE trainer_workouts (
  id SERIAL PRIMARY KEY,
  trainer_id INTEGER REFERENCES trainers(id) ON DELETE CASCADE,
  workout_id INTEGER REFERENCES workouts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(trainer_id, workout_id)
);

-- Создание таблицы абонементов
CREATE TABLE memberships (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  duration_days INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы записей пользователей на тренировки
CREATE TABLE user_bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  workout_id INTEGER REFERENCES workouts(id) ON DELETE CASCADE,
  trainer_id INTEGER REFERENCES trainers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time TIME NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, workout_id, trainer_id, date, time)
);

-- Создание таблицы сообщений
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Создание индексов
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_trainers_user ON trainers(user_id);
CREATE INDEX idx_trainer_workouts_trainer ON trainer_workouts(trainer_id);
CREATE INDEX idx_trainer_workouts_workout ON trainer_workouts(workout_id);
CREATE INDEX idx_user_bookings_user ON user_bookings(user_id);
CREATE INDEX idx_user_bookings_workout ON user_bookings(workout_id);
CREATE INDEX idx_user_bookings_trainer ON user_bookings(trainer_id);
CREATE INDEX idx_user_bookings_date ON user_bookings(date);
CREATE INDEX idx_user_bookings_status ON user_bookings(status);

-- Добавление триггерной функции для автоматического изменения статуса завершенных тренировок
CREATE OR REPLACE FUNCTION update_completed_bookings()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE user_bookings 
  SET status = 'completed' 
  WHERE status = 'scheduled' 
  AND (date < CURRENT_DATE OR (date = CURRENT_DATE AND time < CURRENT_TIME));
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Создание триггера, который будет запускаться каждый день
CREATE TRIGGER trigger_update_completed_bookings
AFTER INSERT OR UPDATE ON user_bookings
EXECUTE PROCEDURE update_completed_bookings();

-- Создание представления для получения данных о тренировках с информацией о тренерах
CREATE VIEW workout_trainers AS
SELECT 
  w.id AS workout_id,
  w.title AS workout_title,
  w.description AS workout_description,
  w.price AS workout_price,
  w.image AS workout_image,
  w.level AS workout_level,
  w.category AS workout_category,
  t.id AS trainer_id,
  t.position AS trainer_position,
  t.description AS trainer_description,
  t.image AS trainer_image,
  u.id AS user_id,
  u.name AS trainer_name
FROM workouts w
JOIN trainer_workouts tw ON w.id = tw.workout_id
JOIN trainers t ON t.id = tw.trainer_id
JOIN users u ON u.id = t.user_id; 
-- Главный скрипт для заполнения всех таблиц базы данных
-- Запускает все скрипты заполнения в правильном порядке с учетом зависимостей

-- Начнем с очистки всех таблиц (опционально)
SET FOREIGN_KEY_CHECKS = 0;

-- Заполняем пользователей
SOURCE ./seed_users.sql;

-- Заполняем тренеров
SOURCE ./seed_trainers.sql;

-- Заполняем тренировки
SOURCE ./seed_workouts.sql;

-- Заполняем расписание
SOURCE ./seed_schedules.sql;

-- Заполняем бронирования
SOURCE ./seed_bookings.sql;

-- Включаем проверку внешних ключей
SET FOREIGN_KEY_CHECKS = 1;

-- Проверяем количество записей в таблицах
SELECT 'Пользователи' AS 'Таблица', COUNT(*) AS 'Количество записей' FROM users
UNION ALL
SELECT 'Тренеры', COUNT(*) FROM trainers
UNION ALL
SELECT 'Тренировки', COUNT(*) FROM workouts
UNION ALL
SELECT 'Расписание', COUNT(*) FROM schedules
UNION ALL
SELECT 'Бронирования', COUNT(*) FROM bookings; 
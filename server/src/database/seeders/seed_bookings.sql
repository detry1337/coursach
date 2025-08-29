-- Очистка таблицы перед вставкой новых данных (опционально)
DELETE FROM bookings;

-- Сброс автоинкремента ID (опционально)
ALTER TABLE bookings AUTO_INCREMENT = 1;

-- Предполагаем, что у нас есть таблица users со следующими id:
-- Например: user_id 1-15 для обычных пользователей

-- Вставка данных о бронированиях для сегодняшних тренировок
INSERT INTO bookings (user_id, schedule_id, status, created_at, updated_at) VALUES 
(1, 1, 'confirmed', NOW(), NOW()),
(2, 1, 'confirmed', NOW(), NOW()),
(3, 2, 'confirmed', NOW(), NOW()),
(4, 2, 'confirmed', NOW(), NOW()),
(5, 2, 'confirmed', NOW(), NOW()),
(6, 3, 'confirmed', NOW(), NOW()),
(7, 3, 'confirmed', NOW(), NOW()),
(8, 4, 'confirmed', NOW(), NOW()),
(9, 5, 'confirmed', NOW(), NOW()),
(10, 5, 'confirmed', NOW(), NOW()),
(11, 6, 'confirmed', NOW(), NOW()),
(12, 6, 'confirmed', NOW(), NOW()),
(13, 6, 'confirmed', NOW(), NOW()),
(14, 7, 'confirmed', NOW(), NOW()),
(15, 7, 'confirmed', NOW(), NOW());

-- Вставка данных о бронированиях для завтрашних тренировок
INSERT INTO bookings (user_id, schedule_id, status, created_at, updated_at) VALUES 
(1, 8, 'confirmed', NOW(), NOW()),
(2, 8, 'confirmed', NOW(), NOW()),
(3, 8, 'confirmed', NOW(), NOW()),
(4, 9, 'confirmed', NOW(), NOW()),
(5, 9, 'confirmed', NOW(), NOW()),
(6, 10, 'confirmed', NOW(), NOW()),
(7, 10, 'confirmed', NOW(), NOW()),
(8, 11, 'confirmed', NOW(), NOW()),
(9, 11, 'confirmed', NOW(), NOW()),
(10, 12, 'confirmed', NOW(), NOW()),
(11, 12, 'confirmed', NOW(), NOW()),
(12, 13, 'confirmed', NOW(), NOW()),
(13, 13, 'confirmed', NOW(), NOW());

-- Вставка данных о бронированиях для послезавтрашних тренировок
INSERT INTO bookings (user_id, schedule_id, status, created_at, updated_at) VALUES 
(1, 14, 'confirmed', NOW(), NOW()),
(2, 14, 'confirmed', NOW(), NOW()),
(3, 15, 'confirmed', NOW(), NOW()),
(4, 15, 'confirmed', NOW(), NOW()),
(5, 16, 'confirmed', NOW(), NOW()),
(6, 16, 'confirmed', NOW(), NOW()),
(7, 17, 'confirmed', NOW(), NOW()),
(8, 17, 'confirmed', NOW(), NOW()),
(9, 18, 'confirmed', NOW(), NOW()),
(10, 18, 'confirmed', NOW(), NOW()),
(11, 19, 'confirmed', NOW(), NOW()),
(12, 20, 'confirmed', NOW(), NOW());

-- Вставка данных о бронированиях со статусом "отменено"
INSERT INTO bookings (user_id, schedule_id, status, created_at, updated_at) VALUES 
(13, 1, 'cancelled', NOW(), NOW()),
(14, 2, 'cancelled', NOW(), NOW()),
(15, 3, 'cancelled', NOW(), NOW()),
(1, 4, 'cancelled', NOW(), NOW()),
(2, 5, 'cancelled', NOW(), NOW());

-- Вставка данных о бронированиях со статусом "ожидание"
INSERT INTO bookings (user_id, schedule_id, status, created_at, updated_at) VALUES 
(3, 21, 'pending', NOW(), NOW()),
(4, 21, 'pending', NOW(), NOW()),
(5, 22, 'pending', NOW(), NOW()),
(6, 22, 'pending', NOW(), NOW()),
(7, 23, 'pending', NOW(), NOW()),
(8, 24, 'pending', NOW(), NOW()),
(9, 25, 'pending', NOW(), NOW()),
(10, 26, 'pending', NOW(), NOW()); 
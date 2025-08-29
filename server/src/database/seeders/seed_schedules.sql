-- Очистка таблицы перед вставкой новых данных (опционально)
DELETE FROM schedules;

-- Сброс автоинкремента ID (опционально)
ALTER TABLE schedules AUTO_INCREMENT = 1;

-- Определим текущую дату для создания расписания на ближайшие дни
-- Примечание: в SQL запросе используйте функцию CURDATE() вместо переменной

-- Вставка данных о расписании тренировок
-- День 1 (сегодня)
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(1, 1, CURDATE(), '09:00-10:00', 10, true, NOW(), NOW()),
(2, 2, CURDATE(), '10:30-11:45', 12, true, NOW(), NOW()),
(3, 3, CURDATE(), '12:00-12:45', 6, true, NOW(), NOW()),
(4, 4, CURDATE(), '14:00-15:00', 8, true, NOW(), NOW()),
(5, 5, CURDATE(), '16:30-17:25', 10, true, NOW(), NOW()),
(6, 6, CURDATE(), '18:00-19:00', 12, true, NOW(), NOW()),
(7, 7, CURDATE(), '19:30-20:20', 8, true, NOW(), NOW());

-- День 2 (завтра)
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(8, 8, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:00-10:00', 15, true, NOW(), NOW()),
(9, 9, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '11:00-12:30', 6, true, NOW(), NOW()),
(10, 10, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00-13:45', 12, true, NOW(), NOW()),
(1, 12, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '15:00-16:15', 7, true, NOW(), NOW()),
(2, 11, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '17:30-19:00', 16, true, NOW(), NOW()),
(3, 3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '19:30-20:15', 6, true, NOW(), NOW());

-- День 3 (послезавтра)
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(4, 4, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '08:30-09:30', 9, true, NOW(), NOW()),
(5, 5, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '10:00-10:55', 10, true, NOW(), NOW()),
(6, 6, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '11:30-12:30', 13, true, NOW(), NOW()),
(7, 7, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '14:00-14:50', 8, true, NOW(), NOW()),
(8, 8, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '16:00-17:00', 18, true, NOW(), NOW()),
(9, 9, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '18:00-19:30', 6, true, NOW(), NOW()),
(10, 10, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '20:00-20:45', 10, true, NOW(), NOW());

-- День 4
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(1, 1, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '09:00-10:00', 10, true, NOW(), NOW()),
(2, 2, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '10:30-11:45', 12, true, NOW(), NOW()),
(3, 3, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '12:00-12:45', 6, true, NOW(), NOW()),
(4, 4, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '14:00-15:00', 8, true, NOW(), NOW()),
(5, 5, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '16:30-17:25', 10, true, NOW(), NOW()),
(6, 6, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '18:00-19:00', 12, true, NOW(), NOW());

-- День 5
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(7, 7, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '09:30-10:20', 8, true, NOW(), NOW()),
(8, 8, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '11:00-12:00', 15, true, NOW(), NOW()),
(9, 9, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '13:30-15:00', 6, true, NOW(), NOW()),
(10, 10, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '16:00-16:45', 12, true, NOW(), NOW()),
(1, 12, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '17:30-18:45', 7, true, NOW(), NOW()),
(2, 11, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '19:30-21:00', 16, true, NOW(), NOW());

-- День 6
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(3, 3, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '10:00-10:45', 6, true, NOW(), NOW()),
(4, 4, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '11:30-12:30', 9, true, NOW(), NOW()),
(5, 5, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '13:00-13:55', 10, true, NOW(), NOW()),
(6, 6, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '15:00-16:00', 13, true, NOW(), NOW()),
(7, 7, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '17:00-17:50', 8, true, NOW(), NOW());

-- День 7
INSERT INTO schedules (trainer_id, workout_id, date, time, available_slots, is_active, created_at, updated_at) VALUES 
(8, 8, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '10:00-11:00', 18, true, NOW(), NOW()),
(9, 9, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '12:00-13:30', 6, true, NOW(), NOW()),
(10, 10, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '14:30-15:15', 10, true, NOW(), NOW()),
(1, 1, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '16:00-17:00', 10, true, NOW(), NOW()),
(2, 2, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '18:00-19:15', 12, true, NOW(), NOW()); 
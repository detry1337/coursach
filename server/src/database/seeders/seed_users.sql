-- Очистка таблицы перед вставкой новых данных (опционально)
DELETE FROM users;

-- Сброс автоинкремента ID (опционально)
ALTER TABLE users AUTO_INCREMENT = 1;

-- Вставка данных о пользователях
-- Примечание: пароли предполагаются захешированными с помощью bcrypt с солью
-- В реальном приложении хешируйте пароли правильно! 
-- Здесь предполагается что хеш пароля "password123" = "$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK"
-- (Рекомендуется использовать более надежные пароли и хранить только хеши)

INSERT INTO users (username, email, password, first_name, last_name, phone, role, is_active, created_at, updated_at) VALUES 
-- Администраторы
('admin', 'admin@fitness.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Администратор', 'Системы', '+7 (900) 123-45-67', 'admin', true, NOW(), NOW()),
('manager', 'manager@fitness.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Сергей', 'Менеджеров', '+7 (900) 123-45-68', 'admin', true, NOW(), NOW()),

-- Обычные пользователи
('user1', 'ivan@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Иван', 'Петров', '+7 (900) 123-11-22', 'user', true, NOW(), NOW()),
('user2', 'maria@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Мария', 'Иванова', '+7 (900) 123-22-33', 'user', true, NOW(), NOW()),
('user3', 'alex@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Алексей', 'Смирнов', '+7 (900) 123-33-44', 'user', true, NOW(), NOW()),
('user4', 'olga@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Ольга', 'Кузнецова', '+7 (900) 123-44-55', 'user', true, NOW(), NOW()),
('user5', 'dmitry@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Дмитрий', 'Попов', '+7 (900) 123-55-66', 'user', true, NOW(), NOW()),
('user6', 'elena@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Елена', 'Соколова', '+7 (900) 123-66-77', 'user', true, NOW(), NOW()),
('user7', 'sergey@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Сергей', 'Михайлов', '+7 (900) 123-77-88', 'user', true, NOW(), NOW()),
('user8', 'anna@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Анна', 'Федорова', '+7 (900) 123-88-99', 'user', true, NOW(), NOW()),
('user9', 'pavel@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Павел', 'Морозов', '+7 (900) 123-99-00', 'user', true, NOW(), NOW()),
('user10', 'natalia@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Наталья', 'Волкова', '+7 (900) 123-00-11', 'user', true, NOW(), NOW()),
('user11', 'andrey@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Андрей', 'Алексеев', '+7 (900) 124-11-22', 'user', true, NOW(), NOW()),
('user12', 'irina@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Ирина', 'Николаева', '+7 (900) 124-22-33', 'user', true, NOW(), NOW()),
('user13', 'maxim@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Максим', 'Захаров', '+7 (900) 124-33-44', 'user', true, NOW(), NOW()),
('user14', 'svetlana@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Светлана', 'Семенова', '+7 (900) 124-44-55', 'user', true, NOW(), NOW()),
('user15', 'roman@example.com', '$2a$10$6B6tS4Ty9Uxe2hkBqt3KxOMkNy9pzB6Fx46qLnR0zvvQ42/9S2jWK', 'Роман', 'Голубев', '+7 (900) 124-55-66', 'user', true, NOW(), NOW()); 
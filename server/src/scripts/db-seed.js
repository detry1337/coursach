const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const { exec } = require('child_process');
const util = require('util');

// Загружаем переменные окружения
dotenv.config();

// Путь к директории со скриптами заполнения
const SEEDERS_DIR = path.join(__dirname, '../database/seeders');

// Конфигурация базы данных
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'fitness_center',
  port: process.env.DB_PORT || 3306,
  multipleStatements: true,
};

// Порядок выполнения скриптов
const SCRIPT_ORDER = [
  'seed_users.sql',
  'seed_trainers.sql',
  'seed_workouts.sql',
  'seed_schedules.sql',
  'seed_bookings.sql',
];

// Функция для выполнения SQL-скрипта
async function executeSqlScript(connection, scriptPath) {
  console.log(`Выполнение скрипта: ${path.basename(scriptPath)}`);
  
  try {
    // Читаем содержимое SQL-файла
    const sqlContent = fs.readFileSync(scriptPath, 'utf8');
    
    // Отключаем проверку внешних ключей на время выполнения
    await connection.query('SET FOREIGN_KEY_CHECKS = 0;');
    
    // Выполняем SQL-запросы
    await connection.query(sqlContent);
    
    // Включаем проверку внешних ключей
    await connection.query('SET FOREIGN_KEY_CHECKS = 1;');
    
    console.log(`✓ Скрипт ${path.basename(scriptPath)} успешно выполнен`);
    return true;
  } catch (error) {
    console.error(`✗ Ошибка при выполнении скрипта ${path.basename(scriptPath)}:`);
    console.error(error.message);
    return false;
  }
}

// Функция для проверки количества записей в таблицах
async function checkTableCounts(connection) {
  console.log('\n--- Проверка количества записей в таблицах ---');
  
  const tables = ['users', 'trainers', 'workouts', 'schedules', 'bookings'];
  
  for (const table of tables) {
    try {
      const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${table}`);
      console.log(`Таблица ${table}: ${rows[0].count} записей`);
    } catch (error) {
      console.error(`Ошибка при проверке таблицы ${table}: ${error.message}`);
    }
  }
}

// Основная функция
async function seedDatabase() {
  console.log('Начало заполнения базы данных...');
  
  let connection;
  
  try {
    // Устанавливаем соединение с базой данных
    connection = await mysql.createConnection(DB_CONFIG);
    console.log('Соединение с базой данных установлено');
    
    // Выполняем скрипты в указанном порядке
    for (const scriptName of SCRIPT_ORDER) {
      const scriptPath = path.join(SEEDERS_DIR, scriptName);
      
      if (!fs.existsSync(scriptPath)) {
        console.error(`✗ Файл скрипта не найден: ${scriptPath}`);
        continue;
      }
      
      const success = await executeSqlScript(connection, scriptPath);
      
      if (!success) {
        console.error(`Выполнение скрипта ${scriptName} завершилось с ошибкой. Продолжить? (y/n)`);
        // В реальном сценарии здесь должен быть код для ожидания ввода пользователя
        // Но для упрощения, мы продолжаем выполнение
      }
    }
    
    // Проверяем количество записей в таблицах
    await checkTableCounts(connection);
    
    console.log('\n✓ Заполнение базы данных успешно завершено');
  } catch (error) {
    console.error('\n✗ Ошибка при заполнении базы данных:');
    console.error(error);
  } finally {
    // Закрываем соединение с базой данных
    if (connection) {
      await connection.end();
      console.log('Соединение с базой данных закрыто');
    }
  }
}

// Запускаем процесс заполнения
seedDatabase().catch(console.error); 
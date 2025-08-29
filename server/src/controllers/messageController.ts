import { Request, Response } from 'express';
import { pool } from '../index';
import { sendEmail } from '../utils/emailUtils';

// Отправка сообщения (для клиентов)
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;

    // Проверка наличия обязательных полей
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
    }

    // Сохранение сообщения в базе данных
    await pool.query(
      'INSERT INTO messages (name, email, subject, message) VALUES ($1, $2, $3, $4)',
      [name, email, subject, message]
    );

    // Формирование HTML тела письма для администратора
    const adminEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <h2 style="color: #333;">Новое сообщение с сайта Фитнес-клуба</h2>
        <p><strong>От:</strong> ${name} (${email})</p>
        <p><strong>Тема:</strong> ${subject}</p>
        <p><strong>Сообщение:</strong></p>
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px;">
          ${message.replace(/\n/g, '<br>')}
        </div>
      </div>
    `;

    // Отправка электронного письма администратору
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@fitnessclub.com';
    await sendEmail(adminEmail, `Новое сообщение: ${subject}`, adminEmailContent);

    // Формирование HTML тела письма для клиента
    const clientEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <h2 style="color: #333;">Ваше сообщение получено</h2>
        <p>Здравствуйте, ${name}!</p>
        <p>Мы получили ваше сообщение на тему "${subject}" и скоро ответим вам.</p>
        <p>Ваше сообщение:</p>
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <p>С уважением,<br>Команда Фитнес-клуба</p>
      </div>
    `;

    // Отправка подтверждения клиенту
    await sendEmail(email, 'Ваше сообщение получено', clientEmailContent);

    res.status(201).json({ message: 'Сообщение успешно отправлено' });
  } catch (error) {
    console.error('Ошибка при отправке сообщения:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение списка сообщений (только для админа)
export const getMessages = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;

    // Запрос на получение сообщений с пагинацией
    const messages = await pool.query(
      'SELECT * FROM messages ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    // Запрос на получение общего количества сообщений
    const totalMessages = await pool.query('SELECT COUNT(*) FROM messages');

    res.status(200).json({
      messages: messages.rows,
      pagination: {
        total: parseInt(totalMessages.rows[0].count),
        currentPage: page,
        totalPages: Math.ceil(parseInt(totalMessages.rows[0].count) / limit),
        limit
      }
    });
  } catch (error) {
    console.error('Ошибка при получении списка сообщений:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение одного сообщения (только для админа)
export const getMessage = async (req: Request, res: Response) => {
  try {
    const messageId = req.params.id;

    // Получение сообщения из базы данных
    const message = await pool.query('SELECT * FROM messages WHERE id = $1', [messageId]);

    if (message.rows.length === 0) {
      return res.status(404).json({ message: 'Сообщение не найдено' });
    }

    // Обновление статуса сообщения на "прочитано"
    if (!message.rows[0].is_read) {
      await pool.query('UPDATE messages SET is_read = TRUE WHERE id = $1', [messageId]);
    }

    res.status(200).json(message.rows[0]);
  } catch (error) {
    console.error('Ошибка при получении сообщения:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Удаление сообщения (только для админа)
export const deleteMessage = async (req: Request, res: Response) => {
  try {
    const messageId = req.params.id;

    // Проверка существования сообщения
    const message = await pool.query('SELECT * FROM messages WHERE id = $1', [messageId]);

    if (message.rows.length === 0) {
      return res.status(404).json({ message: 'Сообщение не найдено' });
    }

    // Удаление сообщения
    await pool.query('DELETE FROM messages WHERE id = $1', [messageId]);

    res.status(200).json({ message: 'Сообщение успешно удалено' });
  } catch (error) {
    console.error('Ошибка при удалении сообщения:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
}; 
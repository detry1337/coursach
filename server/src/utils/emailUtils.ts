import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const emailUser = process.env.EMAIL_USER || '';
const emailPassword = process.env.EMAIL_PASSWORD || '';

// Создание транспорта для nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: emailUser,
    pass: emailPassword,
  },
});

// Отправка электронной почты
export const sendEmail = async (to: string, subject: string, html: string): Promise<boolean> => {
  try {
    const mailOptions = {
      from: emailUser,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Ошибка при отправке email:', error);
    return false;
  }
};

// Шаблон для приветственного письма
export const getWelcomeEmailTemplate = (name: string): string => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <h2 style="color: #333;">Добро пожаловать в Фитнес-клуб!</h2>
      <p>Привет, ${name}!</p>
      <p>Спасибо за регистрацию на нашем сайте. Мы рады приветствовать вас в нашем фитнес-клубе!</p>
      <p>У нас вы найдете:</p>
      <ul>
        <li>Разнообразные тренировки для всех уровней подготовки</li>
        <li>Профессиональных тренеров</li>
        <li>Индивидуальный подход к каждому клиенту</li>
      </ul>
      <p>Если у вас возникнут вопросы, не стесняйтесь обращаться к нам.</p>
      <p>С уважением,<br>Команда Фитнес-клуба</p>
    </div>
  `;
};

// Шаблон для подтверждения записи на тренировку
export const getWorkoutConfirmationTemplate = (name: string, workout: string, date: string): string => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <h2 style="color: #333;">Подтверждение записи на тренировку</h2>
      <p>Привет, ${name}!</p>
      <p>Вы успешно записались на тренировку "${workout}" на ${date}.</p>
      <p>Не забудьте взять с собой спортивную форму и хорошее настроение!</p>
      <p>С уважением,<br>Команда Фитнес-клуба</p>
    </div>
  `;
}; 
import User from './User';
import Subscription from './Subscription';
import Trainer from './Trainer';
import Workout from './Workout';
import Schedule from './Schedule';
import Booking from './Booking';

// Определяем ассоциации между моделями
User.hasMany(Booking, { foreignKey: 'user_id' });
User.hasOne(Subscription, { foreignKey: 'user_id' });

Trainer.hasMany(Schedule, { foreignKey: 'trainer_id' });

Workout.hasMany(Schedule, { foreignKey: 'workout_id' });

Schedule.belongsTo(Trainer, { foreignKey: 'trainer_id' });
Schedule.belongsTo(Workout, { foreignKey: 'workout_id' });
Schedule.hasMany(Booking, { foreignKey: 'schedule_id' });

Booking.belongsTo(User, { foreignKey: 'user_id' });
Booking.belongsTo(Schedule, { foreignKey: 'schedule_id' });

export {
  User,
  Subscription,
  Trainer,
  Workout,
  Schedule,
  Booking
}; 
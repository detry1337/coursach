import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import User from './User';
import Schedule from './Schedule';

class Booking extends Model {
  public id!: number;
  public user_id!: number;
  public schedule_id!: number;
  public status!: string; // scheduled, completed, canceled
  public payment_status!: string; // pending, paid, refunded
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Booking.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    schedule_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'schedules',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'completed', 'canceled'),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    payment_status: {
      type: DataTypes.ENUM('pending', 'paid', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    }
  },
  {
    sequelize,
    tableName: 'bookings',
    modelName: 'Booking',
    timestamps: true,
    underscored: true,
  }
);

// Определяем ассоциации
Booking.belongsTo(User, { foreignKey: 'user_id' });
Booking.belongsTo(Schedule, { foreignKey: 'schedule_id' });

export default Booking; 
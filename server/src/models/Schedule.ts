import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Trainer from './Trainer';
import Workout from './Workout';

class Schedule extends Model {
  public id!: number;
  public trainer_id!: number;
  public workout_id!: number;
  public date!: Date;
  public time!: string;
  public available_slots!: number;
  public is_active!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Schedule.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    trainer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'trainers',
        key: 'id'
      }
    },
    workout_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'workouts',
        key: 'id'
      }
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    time: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    available_slots: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    }
  },
  {
    sequelize,
    tableName: 'schedules',
    modelName: 'Schedule',
    timestamps: true,
    underscored: true,
  }
);

// Определяем ассоциации
Schedule.belongsTo(Trainer, { foreignKey: 'trainer_id' });
Schedule.belongsTo(Workout, { foreignKey: 'workout_id' });

export default Schedule; 
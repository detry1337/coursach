import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

class Workout extends Model {
  public id!: number;
  public title!: string;
  public description!: string;
  public duration!: number; // в минутах
  public intensity!: string; // легкий, средний, высокий
  public category!: string; // силовая, кардио, растяжка и т.д.
  public price!: number;
  public max_participants!: number;
  public is_active!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Workout.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
    },
    intensity: {
      type: DataTypes.ENUM('легкий', 'средний', 'высокий'),
      allowNull: false,
      defaultValue: 'средний',
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    max_participants: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    }
  },
  {
    sequelize,
    tableName: 'workouts',
    modelName: 'Workout',
    timestamps: true,
    underscored: true,
  }
);

export default Workout; 
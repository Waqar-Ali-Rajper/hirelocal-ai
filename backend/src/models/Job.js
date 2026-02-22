import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM(
      'Electrician', 'Plumber', 'Carpenter', 'Tutor', 
      'Tailor', 'Painter', 'Mechanic', 'Other'
    ),
    allowNull: false
  },
  customerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Customers',
      key: 'id'
    }
  },
  latitude: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  longitude: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  budgetMin: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  budgetMax: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  aiSuggested: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('open', 'assigned', 'in_progress', 'completed', 'cancelled'),
    defaultValue: 'open'
  },
  assignedWorkerId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Workers',
      key: 'id'
    }
  },
  aiMatchedWorkers: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  preferredDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true
});

export default Job;
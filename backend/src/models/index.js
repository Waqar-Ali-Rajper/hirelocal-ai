import { sequelize } from '../config/db.js';
import Worker from './Worker.js';
import Customer from './Customer.js';
import Job from './Job.js';
import Review from './Review.js';

// Define associations

// Job belongs to Customer
Job.belongsTo(Customer, {
  foreignKey: 'customerId',
  as: 'customer'
});

Customer.hasMany(Job, {
  foreignKey: 'customerId',
  as: 'jobs'
});

// Job belongs to Worker (assigned)
Job.belongsTo(Worker, {
  foreignKey: 'assignedWorkerId',
  as: 'assignedWorker'
});

Worker.hasMany(Job, {
  foreignKey: 'assignedWorkerId',
  as: 'assignedJobs'
});

// Review associations
Review.belongsTo(Job, {
  foreignKey: 'jobId',
  as: 'job'
});

Review.belongsTo(Worker, {
  foreignKey: 'workerId',
  as: 'worker'
});

Review.belongsTo(Customer, {
  foreignKey: 'customerId',
  as: 'customer'
});

export { sequelize, Worker, Customer, Job, Review };
export default { sequelize, Worker, Customer, Job, Review };
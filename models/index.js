const { sequelize } = require('../config/database');
const User = require('./User');
const Course = require('./Course');
const Transaction = require('./Transaction');
const Enrollment = require('./Enrollment');
const Certificate = require('./Certificate');

// Define relationships

// User-Course relationships
User.hasMany(Course, { foreignKey: 'instructorId', as: 'courses' });
Course.belongsTo(User, { foreignKey: 'instructorId', as: 'instructor' });

// User-Transaction relationships
User.hasMany(Transaction, { foreignKey: 'learnerId', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'learnerId', as: 'learner' });

User.hasMany(Transaction, { foreignKey: 'validatedById', as: 'validatedTransactions' });
Transaction.belongsTo(User, { foreignKey: 'validatedById', as: 'validator' });

// Course-Transaction relationships
Course.hasMany(Transaction, { foreignKey: 'courseId', as: 'transactions' });
Transaction.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

// User-Enrollment relationships
User.hasMany(Enrollment, { foreignKey: 'learnerId', as: 'enrollments' });
Enrollment.belongsTo(User, { foreignKey: 'learnerId', as: 'learner' });

// Course-Enrollment relationships
Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments' });
Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

// Transaction-Enrollment relationships
Transaction.hasOne(Enrollment, { foreignKey: 'transactionId', as: 'enrollment' });
Enrollment.belongsTo(Transaction, { foreignKey: 'transactionId', as: 'transaction' });

// Enrollment-Transaction reverse relationship
Enrollment.hasMany(Transaction, { foreignKey: 'enrollmentId', as: 'relatedTransactions' });
Transaction.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'relatedEnrollment' });

// User-Certificate relationships
User.hasMany(Certificate, { foreignKey: 'learnerId', as: 'certificates' });
Certificate.belongsTo(User, { foreignKey: 'learnerId', as: 'learner' });

// Course-Certificate relationships
Course.hasMany(Certificate, { foreignKey: 'courseId', as: 'certificates' });
Certificate.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

// Enrollment-Certificate relationships
Enrollment.hasOne(Certificate, { foreignKey: 'enrollmentId', as: 'certificate' });
Certificate.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' });

module.exports = {
    sequelize,
    User,
    Course,
    Transaction,
    Enrollment,
    Certificate
};

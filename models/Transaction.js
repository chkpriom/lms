const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    learnerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    courseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Courses',
            key: 'id'
        }
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        get() {
            const value = this.getDataValue('amount');
            return value ? parseFloat(value) : 0;
        }
    },
    status: {
        type: DataTypes.ENUM('pending', 'validated', 'completed', 'failed'),
        defaultValue: 'pending'
    },
    bankFromAccount: {
        type: DataTypes.STRING,
        allowNull: true
    },
    bankToAccount: {
        type: DataTypes.STRING,
        allowNull: true
    },
    validatedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    completedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    enrollmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Enrollments',
            key: 'id'
        }
    }
}, {
    timestamps: true
});

module.exports = Transaction;

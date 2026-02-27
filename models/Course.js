const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Course = sequelize.define('Course', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Course title is required'
            }
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Course description is required'
            }
        }
    },
    instructorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: {
                args: [0],
                msg: 'Price must be greater than or equal to 0'
            }
        },
        get() {
            const value = this.getDataValue('price');
            return value ? parseFloat(value) : 0;
        }
    },
    materials: {
        type: DataTypes.JSON,
        defaultValue: {
            text: '',
            audio: '',
            video: '',
            mcq: []
        }
    },
    uploadPayment: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        get() {
            const value = this.getDataValue('uploadPayment');
            return value ? parseFloat(value) : 0;
        }
    }
}, {
    timestamps: true
});

module.exports = Course;

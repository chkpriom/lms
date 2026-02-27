require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/database');
const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const courseRoutes = require('./routes/course.routes');
const transactionRoutes = require('./routes/transaction.routes');
const certificateRoutes = require('./routes/certificate.routes');

const app = express();

// Connect to database and sync models
const initializeDatabase = async () => {
    await connectDB();
    // Sync all models with database
    // In production, use migrations instead of sync
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('All models synchronized with database');
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (for the web UI)
app.use(express.static('public'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/certificates', certificateRoutes);

// Root route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'LMS API Server is running',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            courses: '/api/courses',
            transactions: '/api/transactions',
            certificates: '/api/certificates'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});


const PORT = process.env.PORT || 5000;

// Start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV}`);
    });
}).catch(error => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
});


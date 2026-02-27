require('dotenv').config();
const { sequelize, User, Course } = require('../models');
const { connectDB } = require('../config/database');

const seedDatabase = async () => {
    try {
        // Connect to database
        await connectDB();

        // Sync all models (drop and recreate tables)
        console.log('Syncing database models...');
        await sequelize.sync({ force: true });
        console.log('Database synced - all tables created.');

        const orgBalance = parseFloat(process.env.ORGANIZATION_INITIAL_BALANCE) || 100000;

        // Create organization
        console.log('Creating organization...');
        const organization = await User.create({
            name: 'LMS Organization',
            email: 'admin@lms.com',
            password: 'admin123',
            role: 'organization',
            balance: orgBalance
        });
        console.log('Organization created:', organization.email);

        // Create Bank User
        console.log('Creating bank user...');
        const bankUser = await User.create({
            name: 'Central Bank Admin',
            email: 'bank@lms.com',
            password: 'bank123',
            role: 'bank',
            balance: 0
        });
        console.log('Bank user created:', bankUser.email);



        // Create 3 instructors
        console.log('Creating instructors...');
        const instructor1 = await User.create({
            name: 'Dr. Sarah Johnson',
            email: 'sarah@lms.com',
            password: 'instructor123',
            role: 'instructor',
            balance: 0
        });

        const instructor2 = await User.create({
            name: 'Prof. Michael Chen',
            email: 'michael@lms.com',
            password: 'instructor123',
            role: 'instructor',
            balance: 0
        });

        const instructor3 = await User.create({
            name: 'Dr. Emily Rodriguez',
            email: 'emily@lms.com',
            password: 'instructor123',
            role: 'instructor',
            balance: 0
        });
        console.log('Instructors created.');

        // Create sample learners
        console.log('Creating sample learners...');
        const learner1 = await User.create({
            name: 'John Doe',
            email: 'john@example.com',
            password: 'learner123',
            role: 'learner',
            balance: 10000, // Give learners initial balance for testing
            bankAccountNumber: '1234567890',
            bankAccountSecret: 'secret123'
        });

        const learner2 = await User.create({
            name: 'Jane Smith',
            email: 'jane@example.com',
            password: 'learner123',
            role: 'learner',
            balance: 15000,
            bankAccountNumber: '0987654321',
            bankAccountSecret: 'secret456'
        });
        console.log('Sample learners created.');

        // Create 5 courses
        console.log('Creating courses...');
        const courses = [
            {
                title: 'Introduction to Web Development',
                description: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript. This comprehensive course covers everything you need to start building modern websites.',
                instructorId: instructor1.id,
                price: 1500,
                materials: {
                    text: 'Welcome to Web Development! This course will teach you HTML5, CSS3, and JavaScript ES6. You will build 5 real-world projects.',
                    audio: 'https://example.com/audio/web-dev-intro.mp3',
                    video: 'https://example.com/video/web-dev-course.mp4',
                    mcq: [
                        {
                            question: 'What does HTML stand for?',
                            options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language'],
                            correctAnswer: 0
                        },
                        {
                            question: 'Which CSS property is used to change text color?',
                            options: ['text-color', 'color', 'font-color', 'text-style'],
                            correctAnswer: 1
                        }
                    ]
                },
                uploadPayment: 5000
            },
            {
                title: 'Advanced Python Programming',
                description: 'Master advanced Python concepts including decorators, generators, async programming, and more. Perfect for intermediate Python developers.',
                instructorId: instructor2.id,
                price: 2000,
                materials: {
                    text: 'Advanced Python topics: Decorators, Context Managers, Metaclasses, Async/Await, and Performance Optimization.',
                    audio: 'https://example.com/audio/python-advanced.mp3',
                    video: 'https://example.com/video/python-course.mp4',
                    mcq: [
                        {
                            question: 'What is a decorator in Python?',
                            options: ['A design pattern', 'A function that modifies another function', 'A class method', 'A data structure'],
                            correctAnswer: 1
                        }
                    ]
                },
                uploadPayment: 5000
            },
            {
                title: 'Machine Learning Fundamentals',
                description: 'Comprehensive introduction to machine learning algorithms, data preprocessing, model evaluation, and practical applications using Python and scikit-learn.',
                instructorId: instructor1.id,
                price: 2500,
                materials: {
                    text: 'Machine Learning covers: Supervised Learning, Unsupervised Learning, Neural Networks, and Real-world Applications.',
                    audio: 'https://example.com/audio/ml-course.mp3',
                    video: 'https://example.com/video/ml-course.mp4',
                    mcq: [
                        {
                            question: 'What is supervised learning?',
                            options: ['Learning without labels', 'Learning with labeled data', 'Clustering data', 'Dimensionality reduction'],
                            correctAnswer: 1
                        }
                    ]
                },
                uploadPayment: 5000
            },
            {
                title: 'Mobile App Development with React Native',
                description: 'Build cross-platform mobile applications for iOS and Android using React Native. Learn state management, navigation, and API integration.',
                instructorId: instructor3.id,
                price: 1800,
                materials: {
                    text: 'React Native fundamentals: Components, Navigation, State Management with Redux, and Native Module Integration.',
                    audio: 'https://example.com/audio/react-native.mp3',
                    video: 'https://example.com/video/react-native-course.mp4',
                    mcq: [
                        {
                            question: 'What is React Native?',
                            options: ['A web framework', 'A mobile app framework', 'A database', 'An IDE'],
                            correctAnswer: 1
                        }
                    ]
                },
                uploadPayment: 5000
            },
            {
                title: 'Data Science with R',
                description: 'Learn data analysis, statistical modeling, and data visualization using R programming language. Perfect for aspiring data scientists.',
                instructorId: instructor2.id,
                price: 2200,
                materials: {
                    text: 'R Programming for Data Science: Data Manipulation with dplyr, Visualization with ggplot2, and Statistical Modeling.',
                    audio: 'https://example.com/audio/r-data-science.mp3',
                    video: 'https://example.com/video/r-course.mp4',
                    mcq: [
                        {
                            question: 'Which package is used for data visualization in R?',
                            options: ['dplyr', 'tidyr', 'ggplot2', 'reshape2'],
                            correctAnswer: 2
                        }
                    ]
                },
                uploadPayment: 5000
            }
        ];

        for (const courseData of courses) {
            const course = await Course.create(courseData);

            // Pay instructor for uploading course
            const instructor = await User.findByPk(courseData.instructorId);
            instructor.balance = parseFloat(instructor.balance) + courseData.uploadPayment;
            await instructor.save();

            // Deduct from organization
            organization.balance = parseFloat(organization.balance) - courseData.uploadPayment;

            console.log(`Course created: ${course.title}`);
        }

        await organization.save();

        console.log('\n✅ Database seeded successfully!');
        console.log('\n=== Account Details ===');
        console.log('\nOrganization:');
        console.log(`  Email: ${organization.email}`);
        console.log(`  Password: admin123`);
        console.log(`  Balance: ${organization.balance}`);

        console.log('\nBank:');
        console.log(`  Email: ${bankUser.email}`);
        console.log(`  Password: bank123`);



        console.log('\nInstructors:');
        console.log(`  1. ${instructor1.name}`);
        console.log(`     Email: ${instructor1.email}`);
        console.log(`     Password: instructor123`);

        console.log(`  2. ${instructor2.name}`);
        console.log(`     Email: ${instructor2.email}`);
        console.log(`     Password: instructor123`);

        console.log(`  3. ${instructor3.name}`);
        console.log(`     Email: ${instructor3.email}`);
        console.log(`     Password: instructor123`);

        console.log('\nSample Learners:');
        console.log(`  1. ${learner1.name}`);
        console.log(`     Email: ${learner1.email}`);
        console.log(`     Password: learner123`);
        console.log(`     Balance: ${learner1.balance}`);

        console.log(`  2. ${learner2.name}`);
        console.log(`     Email: ${learner2.email}`);
        console.log(`     Password: learner123`);
        console.log(`     Balance: ${learner2.balance}`);

        console.log(`\nTotal courses: 5`);
        console.log('=====================\n');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();

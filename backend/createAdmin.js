
const db = require('./config/db');
const bcrypt = require('bcrypt');

const createAdmin = async () => {
    try {
        const name = 'Admin';
        const email = 'admin@mycms.com';
        const password = 'Admin@123';

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert admin into database
        await db.promise().query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, 'admin']
        );

        console.log('Admin account created successfully!');

    } catch (error) {
        console.log('Error creating admin:', error.message);
    } finally {
        db.end();
    }
};

createAdmin();


const db = require('../config/db');
const bcrypt = require('bcrypt');

// Check Admin Access
const isAdmin = (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        res.status(403).json({
            success: false,
            message: 'Only admins can manage users.'
        });
        return false;
    }

    return true;
};

// Get All Users
const getAllUsers = async (req, res) => {
    if (!isAdmin(req, res)) return;

    try {
        const [users] = await db.promise().query(
            `SELECT id, name, email, role, created_at
             FROM users
             ORDER BY created_at DESC`
        );

        res.json({
            success: true,
            users
        });

    } catch (error) {
        console.error('Get Users Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch users.'
        });
    }
};

// Create User
const createUser = async (req, res) => {
    if (!isAdmin(req, res)) return;

    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters.'
            });
        }

        const allowedRoles = ['admin', 'editor', 'author'];
        const userRole = role || 'author';

        if (!allowedRoles.includes(userRole)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user role.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.promise().query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [name.trim(), email.trim(), hashedPassword, userRole]
        );

        res.status(201).json({
            success: true,
            message: 'User created successfully!',
            userId: result.insertId
        });

    } catch (error) {
        console.error('Create User Error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'This email is already registered.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to create user.'
        });
    }
};

// Update User
const updateUser = async (req, res) => {
    if (!isAdmin(req, res)) return;

    try {
        const { name, email, password, role } = req.body;
        const userId = req.params.id;

        if (!name || !email || !role) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and role are required.'
            });
        }

        const allowedRoles = ['admin', 'editor', 'author'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user role.'
            });
        }

        const [existingUsers] = await db.promise().query(
            'SELECT id FROM users WHERE id = ?',
            [userId]
        );

        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        let query;
        let values;

        if (password && password.trim() !== '') {
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'Password must be at least 6 characters.'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            query = `UPDATE users
                     SET name = ?, email = ?, password = ?, role = ?
                     WHERE id = ?`;

            values = [
                name.trim(),
                email.trim(),
                hashedPassword,
                role,
                userId
            ];

        } else {
            query = `UPDATE users
                     SET name = ?, email = ?, role = ?
                     WHERE id = ?`;

            values = [name.trim(), email.trim(), role, userId];
        }

        await db.promise().query(query, values);

        res.json({
            success: true,
            message: 'User updated successfully!'
        });

    } catch (error) {
        console.error('Update User Error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'This email is already registered.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update user.'
        });
    }
};

// Delete User
const deleteUser = async (req, res) => {
    if (!isAdmin(req, res)) return;

    try {
        const userId = Number(req.params.id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID.'
            });
        }

        // Prevent admin from deleting their own account
        if (userId === req.session.user.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account.'
            });
        }

        const [result] = await db.promise().query(
            'DELETE FROM users WHERE id = ?',
            [userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.json({
            success: true,
            message: 'User deleted successfully!'
        });

    } catch (error) {
        console.error('Delete User Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete user.'
        });
    }
};

module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser
};

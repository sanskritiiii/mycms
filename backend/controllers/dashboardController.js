
const db = require('../config/db');

// Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const [pages] = await db.promise().query(
            'SELECT COUNT(*) AS total FROM pages'
        );

        const [posts] = await db.promise().query(
            'SELECT COUNT(*) AS total FROM posts'
        );

        const [categories] = await db.promise().query(
            'SELECT COUNT(*) AS total FROM categories'
        );

        const [users] = await db.promise().query(
            'SELECT COUNT(*) AS total FROM users'
        );

        res.json({
            success: true,
            counts: {
                pages: pages[0].total,
                posts: posts[0].total,
                categories: categories[0].total,
                users: users[0].total
            }
        });

    } catch (error) {
        console.error('Dashboard Stats Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load dashboard statistics.'
        });
    }
};

module.exports = { getDashboardStats };

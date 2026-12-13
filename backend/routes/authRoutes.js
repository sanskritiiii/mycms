
const express = require('express');
const router = express.Router();

const { login, logout } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/logout', logout);

// Check Logged-in User
router.get('/me', authMiddleware, (req, res) => {
    res.json({
        success: true,
        user: req.session.user
    });
});

module.exports = router;

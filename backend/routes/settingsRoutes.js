
const express = require('express');
const router = express.Router();

const {
    getSettings,
    updateSettings
} = require('../controllers/settingsController');

const authMiddleware = require('../middleware/authMiddleware');

// All routes require login
router.use(authMiddleware);

// Get Website Settings
router.get('/', getSettings);

// Update Website Settings
router.put('/', updateSettings);

module.exports = router;

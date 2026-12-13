
const express = require('express');
const router = express.Router();

const {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser
} = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');

// All routes require login
router.use(authMiddleware);

// Get All Users
router.get('/', getAllUsers);

// Create User
router.post('/', createUser);

// Update User
router.put('/:id', updateUser);

// Delete User
router.delete('/:id', deleteUser);

module.exports = router;

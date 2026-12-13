
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    getForms,
    getFormById,
    createForm,
    updateForm,
    deleteForm
} = require('../controllers/formController');

// Protect all admin form routes
router.use(authMiddleware);

// Get all forms
router.get('/', getForms);

// Get single form
router.get('/:id', getFormById);

// Create form
router.post('/', createForm);

// Update form
router.put('/:id', updateForm);

// Delete form
router.delete('/:id', deleteForm);

module.exports = router;

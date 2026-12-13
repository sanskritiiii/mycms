
const express = require('express');
const router = express.Router();

const {
    createPage,
    getAllPages,
    getPageById,
    updatePage,
    deletePage,
    bulkDeletePages
} = require('../controllers/pagesController');

const authMiddleware = require('../middleware/authMiddleware');

// All routes require admin login
router.use(authMiddleware);

// Create Page
router.post('/', createPage);

// Get All Pages
router.get('/', getAllPages);

// Bulk Delete Pages (keep before /:id)
router.delete('/bulk-delete', bulkDeletePages);

// Get Single Page
router.get('/:id', getPageById);

// Update Page
router.put('/:id', updatePage);

// Delete Single Page
router.delete('/:id', deletePage);

module.exports = router;

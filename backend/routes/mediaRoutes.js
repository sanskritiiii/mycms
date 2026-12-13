
const express = require('express');
const router = express.Router();

const {
    uploadMedia,
    getAllMedia,
    deleteMedia
} = require('../controllers/mediaController');

const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get All Media
router.get('/', authMiddleware, getAllMedia);

// Upload Media
router.post(
    '/upload',
    authMiddleware,
    upload.single('image'),
    uploadMedia
);

// Delete Media
router.delete('/:id', authMiddleware, deleteMedia);

module.exports = router;

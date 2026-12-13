
const express = require('express');
const router = express.Router();

const {
    createPost,
    getAllPosts,
    getPostById,
    updatePost,
    deletePost,
    bulkDeletePosts
} = require('../controllers/postsController');

const authMiddleware = require('../middleware/authMiddleware');

// All routes require admin login
router.use(authMiddleware);

// Create Post
router.post('/', createPost);

// Get All Posts
router.get('/', getAllPosts);

// Bulk Delete Posts (keep this before /:id)
router.delete('/bulk-delete', bulkDeletePosts);

// Get Single Post
router.get('/:id', getPostById);

// Update Post
router.put('/:id', updatePost);

// Delete Single Post
router.delete('/:id', deletePost);

module.exports = router;

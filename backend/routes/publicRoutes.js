
const express = require('express');
const router = express.Router();

const {
    getPublishedPages,
    getPublishedPageBySlug,
    getPublishedPosts,
    getPublishedPostBySlug,
    getPublicSettings,
    getPublicForm,
    submitPublicForm
} = require('../controllers/publicController');

// Public Pages
router.get('/pages', getPublishedPages);
router.get('/pages/:slug', getPublishedPageBySlug);

// Public Posts
router.get('/posts', getPublishedPosts);
router.get('/posts/:slug', getPublishedPostBySlug);

// Public Website Settings
router.get('/settings', getPublicSettings);

// Public Forms
router.get('/forms/:id', getPublicForm);
router.post('/forms/:id/submit', submitPublicForm);

module.exports = router;

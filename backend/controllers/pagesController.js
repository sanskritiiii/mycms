
const db = require('../config/db');

// Create New Page
const createPage = async (req, res) => {
    try {
        const { title, content, status } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Page title is required'
            });
        }

        const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const [result] = await db.promise().query(
            `INSERT INTO pages (title, slug, content, status, author_id)
             VALUES (?, ?, ?, ?, ?)`,
            [
                title,
                slug,
                content || '',
                status || 'draft',
                req.session.user.id
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Page created successfully',
            pageId: result.insertId
        });

    } catch (error) {
        console.error('Create Page Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to create page'
        });
    }
};

// Get All Pages
const getAllPages = async (req, res) => {
    try {
        const [pages] = await db.promise().query(
            'SELECT * FROM pages ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            pages
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pages'
        });
    }
};

// Get Single Page
const getPageById = async (req, res) => {
    try {
        const [pages] = await db.promise().query(
            'SELECT * FROM pages WHERE id = ?',
            [req.params.id]
        );

        if (pages.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Page not found'
            });
        }

        res.json({
            success: true,
            page: pages[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch page'
        });
    }
};

// Update Page
const updatePage = async (req, res) => {
    try {
        const { title, content, status } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Page title is required'
            });
        }

        const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const [result] = await db.promise().query(
            `UPDATE pages
             SET title = ?, slug = ?, content = ?, status = ?
             WHERE id = ?`,
            [title, slug, content || '', status || 'draft', req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Page not found'
            });
        }

        res.json({
            success: true,
            message: 'Page updated successfully'
        });

    } catch (error) {
        console.error('Update Page Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update page'
        });
    }
};

// Delete Single Page
const deletePage = async (req, res) => {
    try {
        const [result] = await db.promise().query(
            'DELETE FROM pages WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Page not found'
            });
        }

        res.json({
            success: true,
            message: 'Page deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete page'
        });
    }
};

// Bulk Delete Pages
const bulkDeletePages = async (req, res) => {
    try {
        const { pageIds } = req.body;

        if (
            !Array.isArray(pageIds) ||
            pageIds.length === 0 ||
            !pageIds.every(id => Number.isInteger(id) && id > 0)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid page IDs.'
            });
        }

        const uniqueIds = [...new Set(pageIds)];
        const placeholders = uniqueIds.map(() => '?').join(',');

        const [result] = await db.promise().query(
            `DELETE FROM pages WHERE id IN (${placeholders})`,
            uniqueIds
        );

        res.json({
            success: true,
            message: `${result.affectedRows} page(s) deleted successfully!`,
            deletedCount: result.affectedRows
        });

    } catch (error) {
        console.error('Bulk Delete Pages Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete pages'
        });
    }
};

module.exports = {
    createPage,
    getAllPages,
    getPageById,
    updatePage,
    deletePage,
    bulkDeletePages
};

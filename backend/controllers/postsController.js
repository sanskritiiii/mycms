
const db = require('../config/db');

// Create Post
const createPost = async (req, res) => {
    let connection;

    try {
        const {
            title,
            content,
            status,
            featured_image,
            category_id
        } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Post title is required.'
            });
        }

        const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const author_id = req.session.user.id;

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const [result] = await connection.query(
            `INSERT INTO posts
            (title, slug, content, featured_image, status, author_id)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title,
                slug,
                content || '',
                featured_image || null,
                status || 'draft',
                author_id
            ]
        );

        const postId = result.insertId;

        if (category_id) {
            await connection.query(
                `INSERT INTO post_categories (post_id, category_id)
                VALUES (?, ?)`,
                [postId, category_id]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Post created successfully!',
            postId,
            post: {
                id: postId,
                title,
                slug,
                status: status || 'draft'
            }
        });

    } catch (error) {
        if (connection) await connection.rollback();

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
};

// Get All Posts
const getAllPosts = async (req, res) => {
    try {
        const [posts] = await db.promise().query(
            `SELECT
                posts.*,
                categories.name AS category_name
            FROM posts
            LEFT JOIN post_categories
                ON posts.id = post_categories.post_id
            LEFT JOIN categories
                ON post_categories.category_id = categories.id
            ORDER BY posts.created_at DESC`
        );

        res.json({
            success: true,
            posts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Post
const getPostById = async (req, res) => {
    try {
        const [posts] = await db.promise().query(
            `SELECT posts.*,
                post_categories.category_id
            FROM posts
            LEFT JOIN post_categories
                ON posts.id = post_categories.post_id
            WHERE posts.id = ?
            LIMIT 1`,
            [req.params.id]
        );

        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Post not found.'
            });
        }

        res.json({
            success: true,
            post: posts[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Post
const updatePost = async (req, res) => {
    let connection;

    try {
        const {
            title,
            content,
            status,
            featured_image,
            category_id
        } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Post title is required.'
            });
        }

        const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const [result] = await connection.query(
            `UPDATE posts
            SET title = ?, slug = ?, content = ?,
                featured_image = ?, status = ?
            WHERE id = ?`,
            [
                title,
                slug,
                content || '',
                featured_image || null,
                status || 'draft',
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Post not found.'
            });
        }

        await connection.query(
            'DELETE FROM post_categories WHERE post_id = ?',
            [req.params.id]
        );

        if (category_id) {
            await connection.query(
                `INSERT INTO post_categories (post_id, category_id)
                VALUES (?, ?)`,
                [req.params.id, category_id]
            );
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Post updated successfully!'
        });

    } catch (error) {
        if (connection) await connection.rollback();

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
};

// Delete Single Post
const deletePost = async (req, res) => {
    let connection;

    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        await connection.query(
            'DELETE FROM post_categories WHERE post_id = ?',
            [req.params.id]
        );

        const [result] = await connection.query(
            'DELETE FROM posts WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Post not found.'
            });
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Post deleted successfully!'
        });

    } catch (error) {
        if (connection) await connection.rollback();

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
};

// Bulk Delete Posts
const bulkDeletePosts = async (req, res) => {
    let connection;

    try {
        const { postIds } = req.body;

        if (
            !Array.isArray(postIds) ||
            postIds.length === 0 ||
            !postIds.every(id => Number.isInteger(id) && id > 0)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid post IDs.'
            });
        }

        const uniqueIds = [...new Set(postIds)];

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const placeholders = uniqueIds.map(() => '?').join(',');

        await connection.query(
            `DELETE FROM post_categories
            WHERE post_id IN (${placeholders})`,
            uniqueIds
        );

        const [result] = await connection.query(
            `DELETE FROM posts
            WHERE id IN (${placeholders})`,
            uniqueIds
        );

        await connection.commit();

        res.json({
            success: true,
            message: `${result.affectedRows} post(s) deleted successfully!`,
            deletedCount: result.affectedRows
        });

    } catch (error) {
        if (connection) await connection.rollback();

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
};

module.exports = {
    createPost,
    getAllPosts,
    getPostById,
    updatePost,
    deletePost,
    bulkDeletePosts
};

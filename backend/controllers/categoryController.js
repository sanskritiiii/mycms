
const db = require('../config/db');

// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const [categories] = await db.promise().query(
            'SELECT * FROM categories ORDER BY id DESC'
        );

        res.status(200).json({
            success: true,
            categories
        });

    } catch (error) {
        console.error('Get Categories Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories.'
        });
    }
};

// Create category
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required.'
            });
        }

        const slug = name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const [existing] = await db.promise().query(
            'SELECT id FROM categories WHERE slug = ?',
            [slug]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Category already exists.'
            });
        }

        const [result] = await db.promise().query(
            'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
            [name.trim(), slug, description || '']
        );

        res.status(201).json({
            success: true,
            message: 'Category created successfully!',
            category: {
                id: result.insertId,
                name: name.trim(),
                slug,
                description: description || ''
            }
        });

    } catch (error) {
        console.error('Create Category Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to create category.'
        });
    }
};

// Update category
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required.'
            });
        }

        const slug = name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const [existing] = await db.promise().query(
            'SELECT id FROM categories WHERE slug = ? AND id != ?',
            [slug, id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Another category already uses this name.'
            });
        }

        const [result] = await db.promise().query(
            'UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?',
            [name.trim(), slug, description || '', id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Category updated successfully!'
        });

    } catch (error) {
        console.error('Update Category Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update category.'
        });
    }
};

// Delete category
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.promise().query(
            'DELETE FROM categories WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Category Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete category.'
        });
    }
};

module.exports = {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
};

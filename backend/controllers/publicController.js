
const db = require('../config/db');

// Get all published pages
const getPublishedPages = async (req, res) => {
    try {
        const [pages] = await db.promise().query(
            `SELECT id, title, slug, content, created_at
             FROM pages
             WHERE status = 'published'
             ORDER BY created_at DESC`
        );

        res.json({
            success: true,
            pages
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get single published page
const getPublishedPageBySlug = async (req, res) => {
    try {
        const [pages] = await db.promise().query(
            `SELECT id, title, slug, content, created_at
             FROM pages
             WHERE slug = ? AND status = 'published'`,
            [req.params.slug]
        );

        if (pages.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Page not found.'
            });
        }

        res.json({
            success: true,
            page: pages[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get all published posts
const getPublishedPosts = async (req, res) => {
    try {
        const [posts] = await db.promise().query(
            `SELECT id, title, slug, content, featured_image, created_at
             FROM posts
             WHERE status = 'published'
             ORDER BY created_at DESC`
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


// Get single published post
const getPublishedPostBySlug = async (req, res) => {
    try {
        const [posts] = await db.promise().query(
            `SELECT id, title, slug, content, featured_image, created_at
             FROM posts
             WHERE slug = ? AND status = 'published'`,
            [req.params.slug]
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


// Get Public Website Settings
const getPublicSettings = async (req, res) => {
    try {
        const [rows] = await db.promise().query(
            `SELECT setting_key, setting_value
             FROM settings
             WHERE setting_key IN (
                'site_title',
                'site_tagline',
                'site_url',
                'footer_text'
             )`
        );

        const settings = {};

        rows.forEach((row) => {
            settings[row.setting_key] = row.setting_value || '';
        });

        res.json({
            success: true,
            settings
        });

    } catch (error) {
        console.error('Public Settings Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load website settings.'
        });
    }
};


// Get active public form with fields
const getPublicForm = async (req, res) => {
    try {
        const { id } = req.params;

        const [forms] = await db.promise().query(
            `SELECT id, title, description
             FROM forms
             WHERE id = ? AND status = 'active'`,
            [id]
        );

        if (forms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Form not found or inactive.'
            });
        }

        const [fields] = await db.promise().query(
            `SELECT
                id,
                field_label,
                field_name,
                field_type,
                placeholder,
                is_required,
                field_options,
                field_order
             FROM form_fields
             WHERE form_id = ?
             ORDER BY field_order ASC`,
            [id]
        );

        res.json({
            success: true,
            form: forms[0],
            fields
        });

    } catch (error) {
        console.error('Get Public Form Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to load form.'
        });
    }
};


// Submit public form
const submitPublicForm = async (req, res) => {
    try {
        const { id } = req.params;
        const { submission } = req.body;

        if (
            !submission ||
            typeof submission !== 'object' ||
            Array.isArray(submission)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid form submission.'
            });
        }

        const [forms] = await db.promise().query(
            `SELECT id
             FROM forms
             WHERE id = ? AND status = 'active'`,
            [id]
        );

        if (forms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Form not found or inactive.'
            });
        }

        const [fields] = await db.promise().query(
            `SELECT field_name, field_label, field_type,
                    is_required, field_options
             FROM form_fields
             WHERE form_id = ?`,
            [id]
        );

        const allowedSubmission = {};

        for (const field of fields) {
            const value = submission[field.field_name];

            if (field.is_required && (
                value === undefined ||
                value === null ||
                value === ''
            )) {
                return res.status(400).json({
                    success: false,
                    message: `${field.field_label} is required.`
                });
            }

            if (value === undefined) {
                continue;
            }

            const values = Array.isArray(value) ? value : [value];

            if (!values.every(item => typeof item === 'string')) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid value for ${field.field_label}.`
                });
            }

            if (['select', 'checkbox', 'radio'].includes(field.field_type)) {
                let options = [];

                try {
                    options = JSON.parse(field.field_options || '[]');
                } catch {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid form field options.'
                    });
                }

                if (!values.every(item => options.includes(item))) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid option selected for ${field.field_label}.`
                    });
                }

                if (field.field_type === 'radio' && values.length > 1) {
                    return res.status(400).json({
                        success: false,
                        message: `Please select only one option for ${field.field_label}.`
                    });
                }
            }

            if (field.field_type !== 'checkbox' && values.length > 1) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid multiple values for ${field.field_label}.`
                });
            }

            if (field.field_type === 'email' && value) {
                const email = String(value).trim();

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    return res.status(400).json({
                        success: false,
                        message: `Please enter a valid email address.`
                    });
                }
            }

            allowedSubmission[field.field_name] =
                field.field_type === 'checkbox' && Array.isArray(value)
                    ? value
                    : value;
        }

        await db.promise().query(
            `INSERT INTO form_submissions
             (form_id, submission_data)
             VALUES (?, ?)`,
            [id, JSON.stringify(allowedSubmission)]
        );

        res.status(201).json({
            success: true,
            message: 'Form submitted successfully.'
        });

    } catch (error) {
        console.error('Submit Public Form Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to submit form.'
        });
    }
};


module.exports = {
    getPublishedPages,
    getPublishedPageBySlug,
    getPublishedPosts,
    getPublishedPostBySlug,
    getPublicSettings,
    getPublicForm,
    submitPublicForm
};

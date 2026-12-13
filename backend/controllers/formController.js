
const db = require('../config/db');

// Get all forms
const getForms = async (req, res) => {
    try {
        const [forms] = await db.promise().query(
            `SELECT
                f.id,
                f.title,
                f.description,
                f.status,
                f.created_at,
                COUNT(ff.id) AS total_fields
             FROM forms f
             LEFT JOIN form_fields ff ON f.id = ff.form_id
             GROUP BY f.id
             ORDER BY f.created_at DESC`
        );

        res.json({
            success: true,
            forms
        });

    } catch (error) {
        console.error('Get Forms Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch forms.'
        });
    }
};


// Get single form with fields
const getFormById = async (req, res) => {
    try {
        const { id } = req.params;

        const [forms] = await db.promise().query(
            'SELECT * FROM forms WHERE id = ?',
            [id]
        );

        if (forms.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Form not found.'
            });
        }

        const [fields] = await db.promise().query(
            `SELECT *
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
        console.error('Get Form Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch form.'
        });
    }
};


// Create new form
const createForm = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Form title is required.'
            });
        }

        const [result] = await db.promise().query(
            `INSERT INTO forms (title, description)
             VALUES (?, ?)`,
            [title.trim(), description || '']
        );

        res.status(201).json({
            success: true,
            message: 'Form created successfully.',
            formId: result.insertId,
            shortcode: `[form id="${result.insertId}"]`
        });

    } catch (error) {
        console.error('Create Form Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to create form.'
        });
    }
};


// Update form and its fields
const updateForm = async (req, res) => {
    const pool = db.promise();
    let connection;

    try {
        connection = await pool.getConnection();

        const { id } = req.params;
        const { title, description, status, fields } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Form title is required.'
            });
        }

        if (!['active', 'inactive'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid form status.'
            });
        }

        if (!Array.isArray(fields)) {
            return res.status(400).json({
                success: false,
                message: 'Fields must be an array.'
            });
        }

        const allowedTypes = [
            'text',
            'email',
            'tel',
            'textarea',
            'select',
            'checkbox',
            'radio'
        ];

        for (const field of fields) {

            if (
                !field.label?.trim() ||
                !allowedTypes.includes(field.type)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid form field.'
                });
            }

            if (
                ['select', 'checkbox', 'radio'].includes(field.type) &&
                (
                    !Array.isArray(field.options) ||
                    field.options.length === 0 ||
                    field.options.some(
                        option =>
                            typeof option !== 'string' ||
                            !option.trim()
                    )
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid options for choice fields.'
                });
            }
        }

        await connection.beginTransaction();

        const [existing] = await connection.query(
            'SELECT id FROM forms WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Form not found.'
            });
        }

        await connection.query(
            `UPDATE forms
             SET title = ?, description = ?, status = ?
             WHERE id = ?`,
            [title.trim(), description || '', status, id]
        );

        await connection.query(
            'DELETE FROM form_fields WHERE form_id = ?',
            [id]
        );

        for (let i = 0; i < fields.length; i++) {

            const field = fields[i];

            const fieldName = field.name?.trim() || `field_${i + 1}`;

            await connection.query(
                `INSERT INTO form_fields
                (
                    form_id,
                    field_label,
                    field_name,
                    field_type,
                    placeholder,
                    is_required,
                    field_options,
                    field_order
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id,
                    field.label.trim(),
                    fieldName,
                    field.type,
                    field.placeholder || '',
                    field.required ? 1 : 0,
                    ['select', 'checkbox', 'radio'].includes(field.type)
                        ? JSON.stringify(field.options)
                        : null,
                    i + 1
                ]
            );
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Form updated successfully.'
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error('Update Form Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update form.'
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
};


// Delete form
const deleteForm = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.promise().query(
            'DELETE FROM forms WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Form not found.'
            });
        }

        res.json({
            success: true,
            message: 'Form deleted successfully.'
        });

    } catch (error) {
        console.error('Delete Form Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete form.'
        });
    }
};


module.exports = {
    getForms,
    getFormById,
    createForm,
    updateForm,
    deleteForm
};

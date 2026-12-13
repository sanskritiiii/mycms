
const db = require('../config/db');
const fs = require('fs');
const path = require('path');

// Upload Media
const uploadMedia = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select an image to upload.'
            });
        }

        const fileName = req.file.filename;
        const filePath = `/uploads/media/${fileName}`;
        const fileType = req.file.mimetype;
        const uploadedBy = req.session.user.id;

        const [result] = await db.promise().query(
            `INSERT INTO media
            (file_name, file_path, file_type, uploaded_by)
            VALUES (?, ?, ?, ?)`,
            [req.file.originalname, filePath, fileType, uploadedBy]
        );

        res.status(201).json({
            success: true,
            message: 'Image uploaded successfully!',
            media: {
                id: result.insertId,
                file_name: req.file.originalname,
                file_path: filePath,
                file_type: fileType
            }
        });

    } catch (error) {
        if (req.file) {
            fs.unlink(
                req.file.path,
                () => {}
            );
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Media
const getAllMedia = async (req, res) => {
    try {
        const [media] = await db.promise().query(
            'SELECT * FROM media ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            media
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Media
const deleteMedia = async (req, res) => {
    try {
        const [media] = await db.promise().query(
            'SELECT * FROM media WHERE id = ?',
            [req.params.id]
        );

        if (media.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Media not found.'
            });
        }

        const filePath = path.join(
            __dirname,
            '..',
            media[0].file_path.replace(/^\/+/, '')
        );

        await db.promise().query(
            'DELETE FROM media WHERE id = ?',
            [req.params.id]
        );

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.json({
            success: true,
            message: 'Media deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    uploadMedia,
    getAllMedia,
    deleteMedia
};

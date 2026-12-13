
const db = require('../config/db');

// Check Admin Access
const isAdmin = (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        res.status(403).json({
            success: false,
            message: 'Only admins can manage settings.'
        });
        return false;
    }

    return true;
};

// Get Website Settings
const getSettings = async (req, res) => {
    if (!isAdmin(req, res)) return;

    try {
        const [rows] = await db.promise().query(
            'SELECT setting_key, setting_value FROM settings'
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
        console.error('Get Settings Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings.'
        });
    }
};

// Update Website Settings
const updateSettings = async (req, res) => {
    if (!isAdmin(req, res)) return;

    try {
        const {
            site_title,
            site_tagline,
            site_url,
            admin_email,
            footer_text
        } = req.body;

        if (
            !site_title?.trim() ||
            !site_url?.trim() ||
            !admin_email?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Website name, URL and admin email are required.'
            });
        }

        const settings = {
            site_title: site_title.trim(),
            site_tagline: (site_tagline || '').trim(),
            site_url: site_url.trim(),
            admin_email: admin_email.trim(),
            footer_text: (footer_text || '').trim()
        };

        for (const [key, value] of Object.entries(settings)) {
            await db.promise().query(
                `INSERT INTO settings (setting_key, setting_value)
                 VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
                [key, value]
            );
        }

        res.json({
            success: true,
            message: 'Settings saved successfully!'
        });

    } catch (error) {
        console.error('Update Settings Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to save settings.'
        });
    }
};

module.exports = {
    getSettings,
    updateSettings
};

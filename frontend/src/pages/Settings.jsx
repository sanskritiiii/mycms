
import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import '../styles/Settings.css';

function Settings() {
    const [formData, setFormData] = useState({
        site_title: '',
        site_tagline: '',
        site_url: '',
        admin_email: '',
        footer_text: ''
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const API_URL = 'http://localhost:5000/api/settings';

    // Fetch Settings
    const fetchSettings = async () => {
        try {
            const response = await axios.get(API_URL, {
                withCredentials: true
            });

            setFormData({
                site_title: response.data.settings.site_title || '',
                site_tagline: response.data.settings.site_tagline || '',
                site_url: response.data.settings.site_url || '',
                admin_email: response.data.settings.admin_email || '',
                footer_text: response.data.settings.footer_text || ''
            });

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load settings.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    // Handle Input Changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Save Settings
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');

        try {
            const response = await axios.put(
                API_URL,
                formData,
                { withCredentials: true }
            );

            setMessage(response.data.message);

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to save settings.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="admin-content settings-content">

                <div className="settings-header">
                    <h1>Settings</h1>
                    <p>Manage your website information.</p>
                </div>

                {message && (
                    <div className="settings-message">
                        {message}
                    </div>
                )}

                {loading ? (
                    <p>Loading settings...</p>
                ) : (
                    <div className="settings-card">
                        <h2>General Settings</h2>

                        <form onSubmit={handleSubmit}>

                            <div className="settings-form-group">
                                <label>Website Name</label>
                                <input
                                    type="text"
                                    name="site_title"
                                    value={formData.site_title}
                                    onChange={handleChange}
                                    placeholder="Enter website name"
                                    required
                                />
                            </div>

                            <div className="settings-form-group">
                                <label>Website Tagline</label>
                                <input
                                    type="text"
                                    name="site_tagline"
                                    value={formData.site_tagline}
                                    onChange={handleChange}
                                    placeholder="Enter website tagline"
                                />
                            </div>

                            <div className="settings-form-group">
                                <label>Website URL</label>
                                <input
                                    type="url"
                                    name="site_url"
                                    value={formData.site_url}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                    required
                                />
                            </div>

                            <div className="settings-form-group">
                                <label>Admin Email</label>
                                <input
                                    type="email"
                                    name="admin_email"
                                    value={formData.admin_email}
                                    onChange={handleChange}
                                    placeholder="Enter admin email"
                                    required
                                />
                            </div>

                            <div className="settings-form-group">
                                <label>Footer Copyright Text</label>
                                <input
                                    type="text"
                                    name="footer_text"
                                    value={formData.footer_text}
                                    onChange={handleChange}
                                    placeholder="© 2026 MyCMS. All rights reserved."
                                />
                            </div>

                            <button
                                type="submit"
                                className="save-settings-btn"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Settings'}
                            </button>

                        </form>
                    </div>
                )}

            </main>
        </div>
    );
}

export default Settings;

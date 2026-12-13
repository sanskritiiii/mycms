
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

import '../styles/PublicHome.css';

function PublicPage() {
    const { slug } = useParams();

    const [page, setPage] = useState(null);
    const [settings, setSettings] = useState({
        site_title: 'MyCMS Website',
        footer_text: '© 2026 MyCMS Website. All Rights Reserved.'
    });

    const [forms, setForms] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPageAndSettings = async () => {
            try {
                const [pageResponse, settingsResponse] = await Promise.all([
                    axios.get(
                        `http://localhost:5000/api/public/pages/${slug}`
                    ),
                    axios.get(
                        'http://localhost:5000/api/public/settings'
                    )
                ]);

                const currentPage = pageResponse.data.page;

                setPage(currentPage);

                setSettings(prevSettings => ({
                    ...prevSettings,
                    ...(settingsResponse.data.settings || {})
                }));

                // Find form shortcodes inside page content
                const shortcodeRegex = /\[form\s+id=["']?(\d+)["']?\]/g;

                const matches = [
                    ...currentPage.content.matchAll(shortcodeRegex)
                ];

                const formIds = [
                    ...new Set(matches.map(match => match[1]))
                ];

                // Fetch forms
                const formResults = {};

                await Promise.all(
                    formIds.map(async formId => {
                        try {
                            const response = await axios.get(
                                `http://localhost:5000/api/public/forms/${formId}`
                            );

                            if (response.data.success) {
                                formResults[formId] = response.data;
                            }
                        } catch (formError) {
                            console.error(
                                `Failed to load form ${formId}:`,
                                formError
                            );

                            formResults[formId] = null;
                        }
                    })
                );

                setForms(formResults);

            } catch (err) {
                setError(
                    err.response?.data?.message || 'Page not found.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPageAndSettings();
    }, [slug]);

    const renderContent = () => {
        if (!page) return null;

        const shortcodeRegex = /\[form\s+id=["']?(\d+)["']?\]/g;

        const parts = page.content.split(shortcodeRegex);

        return parts.map((part, index) => {
            // Even indexes contain normal page content
            if (index % 2 === 0) {
                return part ? (
                    <span key={index}>{part}</span>
                ) : null;
            }

            const formId = part;
            const formData = forms[formId];

            if (!formData) {
                return (
                    <p key={index}>
                        Form could not be loaded.
                    </p>
                );
            }

            return (
                <div key={index} className="public-form-container">
                    <h2>{formData.form.title}</h2>

                    {formData.form.description && (
                        <p>{formData.form.description}</p>
                    )}

                    <form
                        onSubmit={async e => {
                            e.preventDefault();

                            const formDataToSubmit = new FormData(e.target);
                            const submission = {};

                            formDataToSubmit.forEach((value, key) => {
                                if (submission[key]) {
                                    if (!Array.isArray(submission[key])) {
                                        submission[key] = [submission[key]];
                                    }

                                    submission[key].push(value);
                                } else {
                                    submission[key] = value;
                                }
                            });

                            try {
                                await axios.post(
                                    `http://localhost:5000/api/public/forms/${formId}/submit`,
                                    { submission }
                                );

                                e.target.reset();
                                alert('Form submitted successfully!');

                            } catch (submitError) {
                                alert(
                                    submitError.response?.data?.message ||
                                    'Failed to submit form.'
                                );
                            }
                        }}
                    >
                        {formData.fields.map(field => (
                            <div className="public-form-field" key={field.id}>
                                <label>
                                    {field.field_label}

                                    {field.is_required === 1 && (
                                        <span> *</span>
                                    )}
                                </label>

                                {['text', 'email', 'tel'].includes(field.field_type) && (
                                    <input
                                        type={field.field_type}
                                        name={field.field_name}
                                        placeholder={field.placeholder}
                                        required={Boolean(field.is_required)}
                                    />
                                )}

                                {field.field_type === 'textarea' && (
                                    <textarea
                                        name={field.field_name}
                                        placeholder={field.placeholder}
                                        required={Boolean(field.is_required)}
                                        rows="4"
                                    />
                                )}

                                {field.field_type === 'select' && (
                                    <select
                                        name={field.field_name}
                                        required={Boolean(field.is_required)}
                                    >
                                        <option value="">Select an option</option>

                                        {JSON.parse(field.field_options || '[]').map(
                                            (option, optionIndex) => (
                                                <option key={optionIndex} value={option}>
                                                    {option}
                                                </option>
                                            )
                                        )}
                                    </select>
                                )}

                                {field.field_type === 'radio' && (
                                    <div>
                                        {JSON.parse(field.field_options || '[]').map(
                                            (option, optionIndex) => (
                                                <label key={optionIndex}>
                                                    <input
                                                        type="radio"
                                                        name={field.field_name}
                                                        value={option}
                                                        required={Boolean(field.is_required) && optionIndex === 0}
                                                    />
                                                    {option}
                                                </label>
                                            )
                                        )}
                                    </div>
                                )}

                                {field.field_type === 'checkbox' && (
                                    <div>
                                        {JSON.parse(field.field_options || '[]').map(
                                            (option, optionIndex) => (
                                                <label key={optionIndex}>
                                                    <input
                                                        type="checkbox"
                                                        name={field.field_name}
                                                        value={option}
                                                    />
                                                    {option}
                                                </label>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        <button type="submit" className="read-button">
                            Submit
                        </button>
                    </form>
                </div>
            );
        });
    };

    if (loading) {
        return <div className="public-home">Loading page...</div>;
    }

    if (error) {
        return (
            <div className="public-home">
                <h2>{error}</h2>
                <Link to="/site">Back to Home</Link>
            </div>
        );
    }

    return (
        <div className="public-home">

            {/* Header */}
            <header className="site-header">
                <div className="nav-container">

                    <Link to="/site" className="site-logo">
                        {settings.site_title}
                    </Link>

                    <nav className="nav-links">
                        <Link to="/site">Home</Link>
                        <Link to="/site">Blog</Link>
                        <Link to="/dashboard">Dashboard</Link>
                    </nav>

                </div>
            </header>

            {/* Page Content */}
            <main className="content-section">

                <article style={{ maxWidth: '900px', margin: '40px auto' }}>

                    <h1 style={{ fontSize: '40px', marginBottom: '25px' }}>
                        {page.title}
                    </h1>

                    <p style={{
                        color: '#777',
                        marginBottom: '30px'
                    }}>
                        Published on {new Date(page.created_at).toLocaleDateString()}
                    </p>

                    <div style={{
                        fontSize: '18px',
                        lineHeight: '1.9',
                        whiteSpace: 'pre-wrap'
                    }}>
                        {renderContent()}
                    </div>

                </article>

                <div style={{
                    textAlign: 'center',
                    margin: '40px 0'
                }}>
                    <Link to="/site" className="read-button">
                        Back to Home
                    </Link>
                </div>

            </main>

            {/* Footer */}
            <footer className="site-footer">
                <p>{settings.footer_text}</p>
            </footer>

        </div>
    );
}

export default PublicPage;

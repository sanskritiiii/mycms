
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';

import Sidebar from '../components/Sidebar';
import '../styles/Forms.css';

function FormEditor() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('active');
    const [fields, setFields] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [shortcode, setShortcode] = useState('');

    useEffect(() => {
        if (id) {
            fetchForm();
        }
    }, [id]);

    const fetchForm = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `http://localhost:5000/api/forms/${id}`,
                { withCredentials: true }
            );

            const form = response.data.form;

            setTitle(form.title || '');
            setDescription(form.description || '');
            setStatus(form.status || 'active');

            setFields(
                (response.data.fields || []).map(field => ({
                    label: field.field_label,
                    name: field.field_name,
                    type: field.field_type,
                    placeholder: field.placeholder || '',
                    required: Boolean(field.is_required),
                    options: field.field_options
                        ? JSON.parse(field.field_options)
                        : []
                }))
            );

            setShortcode(`[form id="${id}"]`);

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load form.'
            );
        } finally {
            setLoading(false);
        }
    };

    const addField = () => {
        setFields(prev => [
            ...prev,
            {
                label: '',
                name: '',
                type: 'text',
                placeholder: '',
                required: false,
                options: []
            }
        ]);
    };

    const updateField = (index, key, value) => {
        setFields(prev =>
            prev.map((field, i) =>
                i === index ? { ...field, [key]: value } : field
            )
        );
    };

    const removeField = (index) => {
        setFields(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setSaving(true);

        try {
            let response;

            if (id) {
                response = await axios.put(
                    `http://localhost:5000/api/forms/${id}`,
                    { title, description, status, fields },
                    { withCredentials: true }
                );

                setMessage('Form updated successfully!');

            } else {
                const createResponse = await axios.post(
                    'http://localhost:5000/api/forms',
                    { title, description },
                    { withCredentials: true }
                );

                const formId = createResponse.data.formId;

                await axios.put(
                    `http://localhost:5000/api/forms/${formId}`,
                    { title, description, status, fields },
                    { withCredentials: true }
                );

                response = createResponse;

                setShortcode(createResponse.data.shortcode);
                setMessage('Form created successfully!');
            }

            if (id) {
                setShortcode(`[form id="${id}"]`);

                setTimeout(() => {
                    navigate('/forms');
                }, 1200);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Something went wrong.'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="admin-layout">
                <Sidebar />
                <main className="forms-content">
                    <p>Loading form...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="forms-content">

                <div className="forms-header">
                    <div>
                        <h1>{id ? 'Edit Form' : 'Create New Form'}</h1>
                        <p>Create and manage your website form fields.</p>
                    </div>

                    <Link to="/forms" className="pages-cancel">
                        Back to Forms
                    </Link>
                </div>

                {message && (
                    <div className="forms-message">
                        {message}
                    </div>
                )}

                <section className="pages-form-card">

                    <div className="pages-card-heading">
                        <h2>Form Details</h2>
                        <p>Enter your form title and description.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="pages-field">
                            <label>Form Title</label>
                            <input
                                type="text"
                                placeholder="Enter form title"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="pages-field">
                            <label>Form Description</label>
                            <textarea
                                rows="3"
                                placeholder="Enter form description"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                            />
                        </div>

                        <div className="pages-field">
                            <label>Status</label>
                            <select
                                value={status}
                                onChange={e => setStatus(e.target.value)}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div className="forms-fields-heading">
                            <div>
                                <h2>Form Fields</h2>
                                <p>Add the fields you want in your form.</p>
                            </div>

                            <button
                                type="button"
                                className="forms-add-btn"
                                onClick={addField}
                            >
                                + Add Field
                            </button>
                        </div>

                        {fields.length === 0 && (
                            <div className="forms-empty">
                                <p>No fields added yet. Click Add Field to get started.</p>
                            </div>
                        )}

                        {fields.map((field, index) => (
                            <div className="form-field-card" key={index}>

                                <div className="form-field-card-heading">
                                    <h3>Field {index + 1}</h3>

                                    <button
                                        type="button"
                                        className="forms-delete-btn"
                                        onClick={() => removeField(index)}
                                    >
                                        Remove
                                    </button>
                                </div>

                                <div className="pages-field">
                                    <label>Field Label</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Full Name"
                                        value={field.label}
                                        onChange={e =>
                                            updateField(index, 'label', e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="pages-field">
                                    <label>Field Type</label>
                                    <select
                                        value={field.type}
                                        onChange={e =>
                                            updateField(index, 'type', e.target.value)
                                        }
                                    >
                                        <option value="text">Text</option>
                                        <option value="email">Email</option>
                                        <option value="tel">Phone</option>
                                        <option value="textarea">Textarea</option>
                                        <option value="select">Dropdown</option>
                                        <option value="checkbox">Checkbox</option>
                                        <option value="radio">Radio</option>
                                    </select>
                                </div>

                                <div className="pages-field">
                                    <label>Placeholder</label>
                                    <input
                                        type="text"
                                        placeholder="Enter placeholder"
                                        value={field.placeholder}
                                        onChange={e =>
                                            updateField(index, 'placeholder', e.target.value)
                                        }
                                    />
                                </div>

                                {['select', 'checkbox', 'radio'].includes(field.type) && (
                                    <div className="pages-field">
                                        <label>Options (one per line)</label>
                                        <textarea
                                            rows="4"
                                            placeholder={'Option 1\nOption 2\nOption 3'}
                                            value={field.options.join('\n')}
                                            onChange={e =>
                                                updateField(
                                                    index,
                                                    'options',
                                                    e.target.value.split('\n')
                                                )
                                            }
                                        />
                                    </div>
                                )}

                                <label className="form-required-option">
                                    <input
                                        type="checkbox"
                                        checked={field.required}
                                        onChange={e =>
                                            updateField(index, 'required', e.target.checked)
                                        }
                                    />
                                    Required Field
                                </label>

                            </div>
                        ))}

                        <div className="pages-form-actions">
                            <button
                                type="submit"
                                className="pages-submit"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : id ? 'Update Form' : 'Save Form'
                                }
                            </button>

                            <button
                                type="button"
                                className="pages-cancel"
                                onClick={() => navigate('/forms')}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>

                    {shortcode && (
                        <div className="forms-shortcode-result">
                            <h3>Your Form Shortcode</h3>
                            <code>{shortcode}</code>
                            <button
                                type="button"
                                onClick={() => navigator.clipboard.writeText(shortcode)}
                            >
                                Copy Shortcode
                            </button>
                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default FormEditor;

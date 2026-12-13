
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import '../styles/Forms.css';

function Forms() {
    const navigate = useNavigate();

    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const fetchForms = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/forms',
                { withCredentials: true }
            );

            if (response.data.success) {
                setForms(response.data.forms);
            }
        } catch (error) {
            console.error('Fetch Forms Error:', error);
            setMessage('Failed to load forms.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchForms();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this form?')) {
            return;
        }

        try {
            await axios.delete(
                `http://localhost:5000/api/forms/${id}`,
                { withCredentials: true }
            );

            setForms((prev) => prev.filter((form) => form.id !== id));
            setMessage('Form deleted successfully.');
        } catch (error) {
            console.error('Delete Form Error:', error);
            setMessage('Failed to delete form.');
        }
    };

    const copyShortcode = (id) => {
        const shortcode = `[form id="${id}"]`;

        navigator.clipboard.writeText(shortcode);
        setMessage('Shortcode copied successfully!');
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="forms-content">
                <div className="forms-header">
                    <div>
                        <h1>Forms</h1>
                        <p>Create and manage your website forms.</p>
                    </div>

                    <button
                        className="forms-add-btn"
                        onClick={() => navigate('/forms/create')}
                    >
                        + Create New Form
                    </button>
                </div>

                {message && (
                    <div className="forms-message">
                        {message}
                    </div>
                )}

                <div className="forms-table-card">
                    {loading ? (
                        <p className="forms-loading">Loading forms...</p>
                    ) : forms.length === 0 ? (
                        <div className="forms-empty">
                            <h3>No Forms Found</h3>
                            <p>Create your first form to get started.</p>
                        </div>
                    ) : (
                        <div className="forms-table-wrapper">
                            <table className="forms-table">
                                <thead>
                                    <tr>
                                        <th>Form Name</th>
                                        <th>Fields</th>
                                        <th>Shortcode</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {forms.map((form) => (
                                        <tr key={form.id}>
                                            <td>{form.title}</td>
                                            <td>{form.total_fields}</td>

                                            <td>
                                                <div className="forms-shortcode">
                                                    <code>
                                                        [form id="{form.id}"]
                                                    </code>

                                                    <button
                                                        onClick={() => copyShortcode(form.id)}
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`form-status ${form.status}`}>
                                                    {form.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="forms-actions">
                                                    <button
                                                        className="forms-edit-btn"
                                                        onClick={() => navigate(`/forms/edit/${form.id}`)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="forms-delete-btn"
                                                        onClick={() => handleDelete(form.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default Forms;

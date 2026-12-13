
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';

import Sidebar from '../components/Sidebar';
import '../styles/Pages.css';

function PageEditor() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [status, setStatus] = useState('draft');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [savedPage, setSavedPage] = useState(null);

    useEffect(() => {
        if (id) {
            fetchPage();
        }
    }, [id]);

    const fetchPage = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `http://localhost:5000/api/pages/${id}`,
                { withCredentials: true }
            );

            const page = response.data.page || response.data.data;

            setTitle(page.title || '');
            setContent(page.content || '');
            setStatus(page.status || 'draft');

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load page.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setSavedPage(null);

        try {
            let response;

            if (id) {
                response = await axios.put(
                    `http://localhost:5000/api/pages/${id}`,
                    { title, content, status },
                    { withCredentials: true }
                );

                setMessage('Page updated successfully!');

            } else {
                response = await axios.post(
                    'http://localhost:5000/api/pages',
                    { title, content, status },
                    { withCredentials: true }
                );

                setMessage('Page created successfully!');
            }

            const page = response.data.page || response.data.data;

            if (status === 'published' && page?.slug) {
                setSavedPage(page);
            } else {
                setTimeout(() => {
                    navigate('/pages');
                }, 1000);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Something went wrong.'
            );
        }
    };

    if (loading) {
        return (
            <div className="admin-layout">
                <Sidebar />
                <main className="pages-main">
                    <p>Loading page...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="pages-main">

                <div className="pages-header">
                    <div>
                        <h1>{id ? 'Edit Page' : 'Add New Page'}</h1>
                        <p>Create and manage your website page.</p>
                    </div>

                    <Link to="/pages" className="pages-cancel">
                        Back to Pages
                    </Link>
                </div>

                {message && (
                    <div className="pages-message">
                        {message}
                    </div>
                )}

                <section className="pages-form-card">

                    <div className="pages-card-heading">
                        <h2>Page Details</h2>
                        <p>Add your page title and content below.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="pages-field">
                            <label>Page Title</label>

                            <input
                                type="text"
                                placeholder="Enter page title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="pages-field">
                            <label>Page Content</label>

                            <textarea
                                rows="12"
                                placeholder="Enter page content"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                            />
                        </div>

                        <div className="pages-field">
                            <label>Status</label>

                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>

                        <div className="pages-form-actions">
                            <button type="submit" className="pages-submit">
                                {id
                                    ? status === 'published' ? 'Update & Publish' : 'Update Page'
                                    : status === 'published' ? 'Publish Page' : 'Save Draft'
                                }
                            </button>

                            <button
                                type="button"
                                className="pages-cancel"
                                onClick={() => navigate('/pages')}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>

                    {savedPage && (
                        <div className="pages-message">
                            <p>Your page is published!</p>

                            <a
                                href={`/page/${savedPage.slug}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                View Page
                            </a>
                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default PageEditor;

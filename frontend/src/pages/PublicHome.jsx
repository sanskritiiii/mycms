
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import '../styles/PublicHome.css';

function PublicHome() {
    const [pages, setPages] = useState([]);
    const [posts, setPosts] = useState([]);
    const [settings, setSettings] = useState({
        site_title: 'MyCMS Website',
        site_tagline: 'Explore our latest pages and blog posts.',
        site_url: '',
        footer_text: '© 2026 MyCMS Website. All Rights Reserved.'
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPublicContent = async () => {
            try {
                const [
                    pagesResponse,
                    postsResponse,
                    settingsResponse
                ] = await Promise.all([
                    axios.get('http://localhost:5000/api/public/pages'),
                    axios.get('http://localhost:5000/api/public/posts'),
                    axios.get('http://localhost:5000/api/public/settings')
                ]);

                setPages(pagesResponse.data.pages || []);
                setPosts(postsResponse.data.posts || []);

                setSettings((prevSettings) => ({
                    ...prevSettings,
                    ...(settingsResponse.data.settings || {})
                }));

            } catch (err) {
                console.error('Public Website Error:', err);
                setError('Failed to load website content.');
            } finally {
                setLoading(false);
            }
        };

        fetchPublicContent();
    }, []);

    if (loading) {
        return <div className="public-home">Loading website...</div>;
    }

    if (error) {
        return <div className="public-home">{error}</div>;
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
                        <Link to="/site">Pages</Link>
                        <Link to="/dashboard">Dashboard</Link>
                    </nav>

                </div>
            </header>

            {/* Hero Section */}
            <section className="hero-section">
                <h1>Welcome to {settings.site_title}</h1>

                <p>
                    {settings.site_tagline ||
                        'Explore our latest pages and blog posts.'}
                </p>
            </section>

            {/* Published Pages */}
            <section className="content-section">
                <h2 className="section-title">Our Pages</h2>

                {pages.length === 0 ? (
                    <p className="empty-message">
                        No published pages available.
                    </p>
                ) : (
                    <div className="content-grid">
                        {pages.map((page) => (
                            <div className="content-card" key={page.id}>
                                <div className="card-content">
                                    <h3>{page.title}</h3>

                                    <p>
                                        {page.content?.substring(0, 120)}
                                    </p>

                                    <Link
                                        to={`/page/${page.slug}`}
                                        className="read-button"
                                    >
                                        Read Page
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Published Posts */}
            <section className="content-section">
                <h2 className="section-title">Latest Blog Posts</h2>

                {posts.length === 0 ? (
                    <p className="empty-message">
                        No published posts available.
                    </p>
                ) : (
                    <div className="content-grid">
                        {posts.map((post) => (
                            <div className="content-card" key={post.id}>

                                {post.featured_image && (
                                    <img
                                        src={post.featured_image}
                                        alt={post.title}
                                    />
                                )}

                                <div className="card-content">
                                    <h3>{post.title}</h3>

                                    <p>
                                        {post.content?.substring(0, 120)}
                                    </p>

                                    <Link
                                        to={`/post/${post.slug}`}
                                        className="read-button"
                                    >
                                        Read More
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Footer */}
            <footer className="site-footer">
                <p>{settings.footer_text}</p>
            </footer>

        </div>
    );
}

export default PublicHome;

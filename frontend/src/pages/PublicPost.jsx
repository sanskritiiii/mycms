
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

import '../styles/PublicHome.css';

function PublicPost() {
    const { slug } = useParams();

    const [post, setPost] = useState(null);

    const [settings, setSettings] = useState({
        site_title: 'MyCMS Website',
        footer_text: '© 2026 MyCMS Website. All Rights Reserved.'
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPostAndSettings = async () => {
            try {
                const [postResponse, settingsResponse] = await Promise.all([
                    axios.get(
                        `http://localhost:5000/api/public/posts/${slug}`
                    ),
                    axios.get(
                        'http://localhost:5000/api/public/settings'
                    )
                ]);

                setPost(postResponse.data.post);

                setSettings((prevSettings) => ({
                    ...prevSettings,
                    ...(settingsResponse.data.settings || {})
                }));

            } catch (err) {
                setError(
                    err.response?.data?.message || 'Post not found.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPostAndSettings();
    }, [slug]);

    if (loading) {
        return <div className="public-home">Loading post...</div>;
    }

    if (error) {
        return (
            <div className="public-home content-section">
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

            {/* Blog Post Content */}
            <main className="content-section">

                <article style={{
                    maxWidth: '900px',
                    margin: '40px auto'
                }}>

                    {post.featured_image && (
                        <img
                            src={post.featured_image}
                            alt={post.title}
                            style={{
                                width: '100%',
                                maxHeight: '450px',
                                objectFit: 'cover',
                                borderRadius: '10px',
                                marginBottom: '30px'
                            }}
                        />
                    )}

                    <h1 style={{
                        fontSize: '40px',
                        marginBottom: '20px'
                    }}>
                        {post.title}
                    </h1>

                    <p style={{
                        color: '#777',
                        marginBottom: '30px'
                    }}>
                        Published on {new Date(post.created_at).toLocaleDateString()}
                    </p>

                    <div style={{
                        fontSize: '18px',
                        lineHeight: '1.9',
                        whiteSpace: 'pre-wrap'
                    }}>
                        {post.content}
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

export default PublicPost;

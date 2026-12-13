
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

import Sidebar from '../components/Sidebar';
import '../styles/Posts.css';

const API_URL = 'http://localhost:5000';

function PostEditor() {
    const navigate = useNavigate();
    const { id } = useParams();

    const isEditing = Boolean(id);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [featuredImage, setFeaturedImage] = useState('');
    const [status, setStatus] = useState('draft');
    const [categoryId, setCategoryId] = useState('');

    const [categories, setCategories] = useState([]);
    const [media, setMedia] = useState([]);

    const [loading, setLoading] = useState(isEditing);
    const [mediaLoading, setMediaLoading] = useState(false);
    const [showMediaLibrary, setShowMediaLibrary] = useState(false);

    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchCategories();

        if (isEditing) {
            fetchPost();
        }
    }, [id]);

    // Fetch Categories
    const fetchCategories = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/api/categories`,
                { withCredentials: true }
            );

            setCategories(response.data.categories || []);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load categories.'
            );
        }
    };

    // Fetch Existing Post
    const fetchPost = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/api/posts/${id}`,
                { withCredentials: true }
            );

            const post = response.data.post;

            setTitle(post.title);
            setContent(post.content || '');
            setFeaturedImage(post.featured_image || '');
            setStatus(post.status);
            setCategoryId(
                post.category_id ? String(post.category_id) : ''
            );

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load post.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch Media Library
    const openMediaLibrary = async () => {
        setShowMediaLibrary(true);
        setMediaLoading(true);
        setMessage('');

        try {
            const response = await axios.get(
                `${API_URL}/api/media`,
                { withCredentials: true }
            );

            setMedia(response.data.media || []);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load Media Library.'
            );
        } finally {
            setMediaLoading(false);
        }
    };

    // Select Featured Image
    const selectFeaturedImage = (image) => {
        setFeaturedImage(`${API_URL}${image.file_path}`);
        setShowMediaLibrary(false);
    };

    // Submit Post
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const postData = {
            title,
            content,
            featured_image: featuredImage,
            status,
            category_id: categoryId || null
        };

        try {
            if (isEditing) {
                await axios.put(
                    `${API_URL}/api/posts/${id}`,
                    postData,
                    { withCredentials: true }
                );
            } else {
                await axios.post(
                    `${API_URL}/api/posts`,
                    postData,
                    { withCredentials: true }
                );
            }

            // Success Message
            if (status === 'published') {
                setMessage(
                    isEditing
                        ? 'Post updated and published successfully!'
                        : 'Post published successfully!'
                );
            } else {
                setMessage(
                    isEditing
                        ? 'Post updated successfully!'
                        : 'Post saved successfully!'
                );
            }

            // Redirect to Posts Listing
            setTimeout(() => {
                navigate('/posts');
            }, 1500);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Something went wrong.'
            );
        }
    };

    if (loading) {
        return <p className="posts-empty">Loading post...</p>;
    }

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="posts-main">

                <div className="posts-header">
                    <div>
                        <h1>{isEditing ? 'Edit Post' : 'Add New Post'}</h1>
                        <p>
                            {isEditing
                                ? 'Update your blog post details.'
                                : 'Create a new blog post for your website.'}
                        </p>
                    </div>
                </div>

                <Link
                    to="/posts"
                    className="post-edit-button"
                    style={{
                        display: 'inline-block',
                        marginBottom: '20px'
                    }}
                >
                    ← Back to Posts
                </Link>

                {message && (
                    <div className="posts-message">
                        {message}
                    </div>
                )}

                <section className="posts-form-card">

                    <div className="posts-card-heading">
                        <h2>Post Details</h2>
                        <p>
                            Add your post title, content and featured image.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        {/* Post Title */}
                        <div className="posts-field">
                            <label>Post Title</label>

                            <input
                                type="text"
                                placeholder="Enter post title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        {/* Post Content */}
                        <div className="posts-field">
                            <label>Post Content</label>

                            <textarea
                                rows="8"
                                placeholder="Enter post content"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                            />
                        </div>

                        {/* Category */}
                        <div className="posts-field">
                            <label>Category</label>

                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                            >
                                <option value="">Select Category</option>

                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Featured Image */}
                        <div className="posts-field">
                            <label>Featured Image</label>

                            <button
                                type="button"
                                onClick={openMediaLibrary}
                                style={styles.mediaButton}
                            >
                                Select from Media Library
                            </button>

                            <p style={styles.orText}>
                                OR enter image URL
                            </p>

                            <input
                                type="url"
                                placeholder="Enter image URL"
                                value={featuredImage}
                                onChange={(e) =>
                                    setFeaturedImage(e.target.value)
                                }
                            />

                            {featuredImage && (
                                <div style={{ marginTop: '15px' }}>
                                    <img
                                        src={featuredImage}
                                        alt="Featured preview"
                                        style={styles.preview}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setFeaturedImage('')}
                                        style={styles.removeButton}
                                    >
                                        Remove Image
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Status */}
                        <div className="posts-field">
                            <label>Status</label>

                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>

                        {/* Form Buttons */}
                        <div className="posts-form-actions">

                            <button
                                type="submit"
                                className="posts-submit"
                            >
                                {isEditing
                                    ? 'Update Post'
                                    : status === 'published'
                                        ? 'Publish Post'
                                        : 'Save Draft'}
                            </button>

                            <button
                                type="button"
                                className="posts-cancel"
                                onClick={() => navigate('/posts')}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>
                </section>

            </main>

            {/* Media Library Modal */}
            {showMediaLibrary && (
                <div style={styles.overlay}>

                    <div style={styles.modal}>

                        <div style={styles.modalHeader}>
                            <h2>Select Featured Image</h2>

                            <button
                                type="button"
                                onClick={() => setShowMediaLibrary(false)}
                                style={styles.closeButton}
                            >
                                ×
                            </button>
                        </div>

                        {mediaLoading ? (
                            <p>Loading images...</p>
                        ) : media.length === 0 ? (
                            <p>
                                No images found. Please upload images in
                                the Media Library first.
                            </p>
                        ) : (
                            <div style={styles.mediaGrid}>
                                {media.map((image) => (
                                    <div
                                        key={image.id}
                                        style={styles.mediaCard}
                                        onClick={() =>
                                            selectFeaturedImage(image)
                                        }
                                    >
                                        <img
                                            src={`${API_URL}${image.file_path}`}
                                            alt={image.file_name}
                                            style={styles.mediaImage}
                                        />

                                        <p style={styles.mediaName}>
                                            {image.file_name}
                                        </p>

                                        <button
                                            type="button"
                                            style={styles.selectButton}
                                        >
                                            Select Image
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>

                </div>
            )}

        </div>
    );
}

const styles = {
    mediaButton: {
        background: '#11499c',
        color: '#fff',
        border: 'none',
        padding: '11px 18px',
        borderRadius: '6px',
        cursor: 'pointer',
        marginTop: '8px'
    },

    orText: {
        color: '#777',
        fontSize: '13px',
        margin: '12px 0'
    },

    preview: {
        display: 'block',
        maxWidth: '250px',
        maxHeight: '200px',
        objectFit: 'contain',
        borderRadius: '8px'
    },

    removeButton: {
        marginTop: '10px',
        background: '#dc3545',
        color: '#fff',
        border: 'none',
        padding: '8px 12px',
        borderRadius: '5px',
        cursor: 'pointer'
    },

    overlay: {
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.65)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
    },

    modal: {
        background: '#fff',
        width: '100%',
        maxWidth: '900px',
        maxHeight: '85vh',
        overflowY: 'auto',
        borderRadius: '12px',
        padding: '25px'
    },

    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '25px'
    },

    closeButton: {
        border: 'none',
        background: 'transparent',
        fontSize: '30px',
        cursor: 'pointer',
        color: '#555'
    },

    mediaGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
        gap: '20px'
    },

    mediaCard: {
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '10px',
        cursor: 'pointer',
        textAlign: 'center'
    },

    mediaImage: {
        width: '100%',
        height: '140px',
        objectFit: 'cover',
        borderRadius: '5px'
    },

    mediaName: {
        fontSize: '12px',
        margin: '10px 0',
        overflowWrap: 'anywhere'
    },

    selectButton: {
        background: '#11499c',
        color: '#fff',
        border: 'none',
        padding: '8px 12px',
        borderRadius: '5px',
        cursor: 'pointer',
        width: '100%'
    }
};

export default PostEditor;

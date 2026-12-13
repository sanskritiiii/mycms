
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import '../styles/Posts.css';

function Posts() {
    const navigate = useNavigate();

    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    // Search and Filter
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Sorting
    const [sortOrder, setSortOrder] = useState('newest');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [postsPerPage, setPostsPerPage] = useState(5);

    // Bulk Selection
    const [selectedPosts, setSelectedPosts] = useState([]);

    const fetchPosts = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/posts',
                { withCredentials: true }
            );

            setPosts(response.data.posts || []);

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load posts.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    // Delete Single Post
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this post?'
        );

        if (!confirmDelete) return;

        setMessage('');

        try {
            await axios.delete(
                `http://localhost:5000/api/posts/${id}`,
                { withCredentials: true }
            );

            setSelectedPosts((previous) =>
                previous.filter((postId) => postId !== id)
            );

            setMessage('Post deleted successfully!');
            await fetchPosts();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete post.'
            );
        }
    };

    // Search and Status Filter
    const filteredPosts = posts.filter((post) => {
        const matchesSearch = post.title
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === 'all' || post.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Sorting
    const sortedPosts = [...filteredPosts].sort((a, b) => {
        switch (sortOrder) {
            case 'oldest':
                return new Date(a.created_at) - new Date(b.created_at);

            case 'title-asc':
                return (a.title || '').localeCompare(b.title || '');

            case 'title-desc':
                return (b.title || '').localeCompare(a.title || '');

            case 'newest':
            default:
                return new Date(b.created_at) - new Date(a.created_at);
        }
    });

    // Pagination
    const totalPages = Math.ceil(sortedPosts.length / postsPerPage);

    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;

    const currentPosts = sortedPosts.slice(startIndex, endIndex);

    // Check whether all visible posts are selected
    const allCurrentSelected =
        currentPosts.length > 0 &&
        currentPosts.every((post) => selectedPosts.includes(post.id));

    // Select or Deselect One Post
    const handleSelectPost = (id) => {
        setSelectedPosts((previous) =>
            previous.includes(id)
                ? previous.filter((postId) => postId !== id)
                : [...previous, id]
        );
    };

    // Select or Deselect All Posts on Current Page
    const handleSelectAll = () => {
        if (allCurrentSelected) {
            setSelectedPosts((previous) =>
                previous.filter(
                    (id) => !currentPosts.some((post) => post.id === id)
                )
            );
        } else {
            setSelectedPosts((previous) => [
                ...new Set([
                    ...previous,
                    ...currentPosts.map((post) => post.id)
                ])
            ]);
        }
    };

    // Bulk Delete
    const handleBulkDelete = async () => {
        if (selectedPosts.length === 0) {
            setMessage('Please select at least one post.');
            return;
        }

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${selectedPosts.length} selected post(s)?`
        );

        if (!confirmDelete) return;

        setMessage('');

        try {
            const response = await axios.delete(
                'http://localhost:5000/api/posts/bulk-delete',
                {
                    data: {
                        postIds: selectedPosts
                    },
                    withCredentials: true
                }
            );

            setMessage(
                response.data.message || 'Selected posts deleted successfully!'
            );

            setSelectedPosts([]);
            setCurrentPage(1);

            await fetchPosts();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete selected posts.'
            );
        }
    };

    const handleSearch = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
        setSelectedPosts([]);
    };

    const handleStatusFilter = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
        setSelectedPosts([]);
    };

    const handleSort = (value) => {
        setSortOrder(value);
        setCurrentPage(1);
    };

    const handlePostsPerPage = (value) => {
        setPostsPerPage(Number(value));
        setCurrentPage(1);
        setSelectedPosts([]);
    };

    const handleReset = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setSortOrder('newest');
        setCurrentPage(1);
        setSelectedPosts([]);
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="posts-main">

                <div className="posts-header">
                    <div>
                        <h1>Posts Management</h1>
                        <p>Manage all your website blog posts here.</p>
                    </div>

                    <div>
                        <div className="posts-count">
                            Total Posts: {posts.length}
                        </div>

                        <button
                            className="posts-submit"
                            onClick={() => navigate('/posts/new')}
                            style={{ marginTop: '12px' }}
                        >
                            + Add New Post
                        </button>
                    </div>
                </div>

                {message && (
                    <div className="posts-message">
                        {message}
                    </div>
                )}

                <section className="posts-table-card">

                    <div className="posts-card-heading">
                        <h2>All Posts</h2>
                        <p>View and manage your existing blog posts.</p>
                    </div>

                    {/* Search, Filter and Sorting */}
                    <div style={styles.filterContainer}>

                        <input
                            type="text"
                            placeholder="Search posts by title..."
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                            style={styles.searchInput}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => handleStatusFilter(e.target.value)}
                            style={styles.filterSelect}
                        >
                            <option value="all">All Statuses</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </select>

                        <select
                            value={sortOrder}
                            onChange={(e) => handleSort(e.target.value)}
                            style={styles.filterSelect}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="title-asc">Title (A-Z)</option>
                            <option value="title-desc">Title (Z-A)</option>
                        </select>

                        <select
                            value={postsPerPage}
                            onChange={(e) => handlePostsPerPage(e.target.value)}
                            style={styles.filterSelect}
                        >
                            <option value="5">5 Per Page</option>
                            <option value="10">10 Per Page</option>
                            <option value="20">20 Per Page</option>
                        </select>

                        <button
                            type="button"
                            onClick={handleReset}
                            style={styles.resetButton}
                        >
                            Reset
                        </button>

                    </div>

                    {/* Bulk Actions */}
                    {selectedPosts.length > 0 && (
                        <div style={styles.bulkActionContainer}>
                            <span>
                                {selectedPosts.length} post(s) selected
                            </span>

                            <button
                                type="button"
                                onClick={handleBulkDelete}
                                style={styles.bulkDeleteButton}
                            >
                                Delete Selected
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <p className="posts-empty">Loading posts...</p>
                    ) : posts.length === 0 ? (
                        <p className="posts-empty">
                            No posts found. Click Add New Post to create your first post.
                        </p>
                    ) : sortedPosts.length === 0 ? (
                        <p className="posts-empty">
                            No posts match your search or selected filter.
                        </p>
                    ) : (
                        <>
                            <div className="posts-table-wrapper">

                                <table className="posts-table">

                                    <thead>
                                        <tr>
                                            <th>
                                                <input
                                                    type="checkbox"
                                                    checked={allCurrentSelected}
                                                    onChange={handleSelectAll}
                                                    title="Select all posts on this page"
                                                />
                                            </th>
                                            <th>Title</th>
                                            <th>Slug</th>
                                            <th>Category</th>
                                            <th>Status</th>
                                            <th>Created At</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {currentPosts.map((post) => (
                                            <tr key={post.id}>

                                                <td>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedPosts.includes(post.id)}
                                                        onChange={() => handleSelectPost(post.id)}
                                                    />
                                                </td>

                                                <td className="post-title-cell">
                                                    {post.title}
                                                </td>

                                                <td>{post.slug}</td>

                                                <td>
                                                    {post.category_name || 'Uncategorized'}
                                                </td>

                                                <td>
                                                    <span className={`post-status ${post.status}`}>
                                                        {post.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    {new Date(post.created_at).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    <div className="post-actions">

                                                        <button
                                                            className="post-edit-button"
                                                            onClick={() => navigate(`/posts/edit/${post.id}`)}
                                                        >
                                                            Edit
                                                        </button>

                                                        {post.status === 'published' && (
                                                            <Link
                                                                to={`/post/${post.slug}`}
                                                                className="post-edit-button"
                                                                target="_blank"
                                                            >
                                                                View
                                                            </Link>
                                                        )}

                                                        <button
                                                            className="post-delete-button"
                                                            onClick={() => handleDelete(post.id)}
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

                            {/* Pagination */}
                            <div style={styles.paginationContainer}>

                                <p style={styles.paginationInfo}>
                                    Showing {startIndex + 1} to {Math.min(endIndex, sortedPosts.length)} of {sortedPosts.length} posts
                                </p>

                                <div style={styles.paginationButtons}>

                                    <button
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        style={styles.pageButton}
                                    >
                                        Previous
                                    </button>

                                    {Array.from(
                                        { length: totalPages },
                                        (_, index) => index + 1
                                    ).map((page) => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            style={{
                                                ...styles.pageButton,
                                                ...(currentPage === page
                                                    ? styles.activePageButton
                                                    : {})
                                            }}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        style={styles.pageButton}
                                    >
                                        Next
                                    </button>

                                </div>

                            </div>
                        </>
                    )}

                </section>

            </main>
        </div>
    );
}

const styles = {
    filterContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
        marginBottom: '22px'
    },

    searchInput: {
        flex: '1',
        minWidth: '200px',
        padding: '11px 14px',
        border: '1px solid #ddd',
        borderRadius: '6px',
        fontSize: '14px'
    },

    filterSelect: {
        minWidth: '140px',
        padding: '11px 14px',
        border: '1px solid #ddd',
        borderRadius: '6px',
        background: '#fff',
        fontSize: '14px'
    },

    resetButton: {
        padding: '11px 18px',
        background: '#e9ecef',
        color: '#333',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer'
    },

    bulkActionContainer: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        padding: '14px',
        marginBottom: '18px',
        background: '#f1f5f9',
        borderRadius: '6px',
        fontSize: '14px'
    },

    bulkDeleteButton: {
        padding: '10px 16px',
        background: '#dc3545',
        color: '#fff',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer'
    },

    paginationContainer: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginTop: '22px'
    },

    paginationInfo: {
        fontSize: '14px',
        color: '#666',
        margin: 0
    },

    paginationButtons: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap'
    },

    pageButton: {
        padding: '8px 12px',
        border: '1px solid #ddd',
        borderRadius: '5px',
        background: '#fff',
        color: '#333',
        cursor: 'pointer',
        fontSize: '13px'
    },

    activePageButton: {
        background: '#1683d8',
        color: '#fff',
        border: '1px solid #1683d8'
    }
};

export default Posts;


import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import '../styles/Pages.css';

function Pages() {
    const navigate = useNavigate();

    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    // Search, Filter, Sort and Pagination
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);

    // Bulk Selection
    const [selectedPages, setSelectedPages] = useState([]);

    const fetchPages = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/pages',
                { withCredentials: true }
            );

            setPages(response.data.pages || response.data.data || []);

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load pages.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPages();
    }, []);

    // Filter Pages
    const filteredPages = pages.filter((page) => {
        const matchesSearch = page.title
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === 'all' || page.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Sort Pages
    const sortedPages = [...filteredPages].sort((a, b) => {
        if (sortBy === 'newest') {
            return new Date(b.created_at) - new Date(a.created_at);
        }

        if (sortBy === 'oldest') {
            return new Date(a.created_at) - new Date(b.created_at);
        }

        if (sortBy === 'title-asc') {
            return (a.title || '').localeCompare(b.title || '');
        }

        if (sortBy === 'title-desc') {
            return (b.title || '').localeCompare(a.title || '');
        }

        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedPages.length / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;

    const paginatedPages = sortedPages.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    // Select All Pages on Current Page
    const allCurrentSelected =
        paginatedPages.length > 0 &&
        paginatedPages.every((page) => selectedPages.includes(page.id));

    const handleSelectAll = (checked) => {
        if (checked) {
            const currentIds = paginatedPages.map((page) => page.id);

            setSelectedPages((prev) => [
                ...new Set([...prev, ...currentIds])
            ]);
        } else {
            const currentIds = paginatedPages.map((page) => page.id);

            setSelectedPages((prev) =>
                prev.filter((id) => !currentIds.includes(id))
            );
        }
    };

    // Select Individual Page
    const handleSelectPage = (id) => {
        setSelectedPages((prev) =>
            prev.includes(id)
                ? prev.filter((pageId) => pageId !== id)
                : [...prev, id]
        );
    };

    // Delete Single Page
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this page?'
        );

        if (!confirmDelete) return;

        setMessage('');

        try {
            await axios.delete(
                `http://localhost:5000/api/pages/${id}`,
                { withCredentials: true }
            );

            setMessage('Page deleted successfully!');
            setSelectedPages((prev) => prev.filter((pageId) => pageId !== id));

            await fetchPages();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete page.'
            );
        }
    };

    // Bulk Delete Pages
    const handleBulkDelete = async () => {
        if (selectedPages.length === 0) {
            setMessage('Please select at least one page.');
            return;
        }

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${selectedPages.length} selected page(s)?`
        );

        if (!confirmDelete) return;

        setMessage('');

        try {
            const response = await axios.delete(
                'http://localhost:5000/api/pages/bulk-delete',
                {
                    data: { pageIds: selectedPages },
                    withCredentials: true
                }
            );

            setMessage(
                response.data.message || 'Selected pages deleted successfully!'
            );

            setSelectedPages([]);
            setCurrentPage(1);

            await fetchPages();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete selected pages.'
            );
        }
    };

    // Reset Filters
    const handleReset = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setSortBy('newest');
        setItemsPerPage(5);
        setCurrentPage(1);
        setSelectedPages([]);
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="pages-main">

                {/* Page Header */}
                <div className="pages-header">
                    <div>
                        <h1>Pages Management</h1>
                        <p>Manage all your website pages here.</p>
                    </div>

                    <div>
                        <div className="pages-count">
                            Total Pages: {pages.length}
                        </div>

                        <button
                            className="pages-submit"
                            onClick={() => navigate('/pages/new')}
                            style={{ marginTop: '12px' }}
                        >
                            + Add New Page
                        </button>
                    </div>
                </div>

                {/* Message */}
                {message && (
                    <div className="pages-message">
                        {message}
                    </div>
                )}

                {/* All Pages */}
                <section className="pages-table-card">

                    <div className="pages-card-heading">
                        <h2>All Pages</h2>
                        <p>View and manage your existing website pages.</p>
                    </div>

                    {/* Search and Filters */}
                    <div style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                        padding: '20px',
                        alignItems: 'center'
                    }}>

                        <input
                            type="text"
                            placeholder="Search pages by title..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                                setSelectedPages([]);
                            }}
                            style={{
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '5px',
                                minWidth: '220px',
                                flex: '1'
                            }}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                                setSelectedPages([]);
                            }}
                            style={{
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '5px'
                            }}
                        >
                            <option value="all">All Statuses</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => {
                                setSortBy(e.target.value);
                                setCurrentPage(1);
                            }}
                            style={{
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '5px'
                            }}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="title-asc">Title A-Z</option>
                            <option value="title-desc">Title Z-A</option>
                        </select>

                        <button
                            onClick={handleReset}
                            style={{
                                padding: '10px 16px',
                                border: 'none',
                                borderRadius: '5px',
                                background: '#e5e7eb',
                                cursor: 'pointer'
                            }}
                        >
                            Reset
                        </button>

                    </div>

                    {/* Bulk Delete Button */}
                    {selectedPages.length > 0 && (
                        <div style={{
                            padding: '0 20px 15px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flexWrap: 'wrap'
                        }}>
                            <span>
                                {selectedPages.length} page(s) selected
                            </span>

                            <button
                                onClick={handleBulkDelete}
                                style={{
                                    padding: '9px 16px',
                                    background: '#dc2626',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '5px',
                                    cursor: 'pointer'
                                }}
                            >
                                Delete Selected
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <p className="pages-empty">Loading pages...</p>
                    ) : pages.length === 0 ? (
                        <p className="pages-empty">
                            No pages found. Click Add New Page to create your first page.
                        </p>
                    ) : sortedPages.length === 0 ? (
                        <p className="pages-empty">
                            No pages match your search or filter.
                        </p>
                    ) : (
                        <>

                            <div className="pages-table-wrapper">

                                <table className="pages-table">

                                    <thead>
                                        <tr>
                                            <th>
                                                <input
                                                    type="checkbox"
                                                    checked={allCurrentSelected}
                                                    onChange={(e) =>
                                                        handleSelectAll(e.target.checked)
                                                    }
                                                />
                                            </th>
                                            <th>Title</th>
                                            <th>Slug</th>
                                            <th>Status</th>
                                            <th>Created At</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {paginatedPages.map((page) => (
                                            <tr key={page.id}>

                                                <td>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedPages.includes(page.id)}
                                                        onChange={() => handleSelectPage(page.id)}
                                                    />
                                                </td>

                                                <td className="page-title-cell">
                                                    {page.title}
                                                </td>

                                                <td>{page.slug}</td>

                                                <td>
                                                    <span className={`page-status ${page.status}`}>
                                                        {page.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    {new Date(page.created_at).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    <div className="page-actions">

                                                        <button
                                                            className="page-edit-button"
                                                            onClick={() => navigate(`/pages/edit/${page.id}`)}
                                                        >
                                                            Edit
                                                        </button>

                                                        {page.status === 'published' && (
                                                            <Link
                                                                to={`/page/${page.slug}`}
                                                                className="page-edit-button"
                                                                target="_blank"
                                                            >
                                                                View
                                                            </Link>
                                                        )}

                                                        <button
                                                            className="page-delete-button"
                                                            onClick={() => handleDelete(page.id)}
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
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '15px',
                                padding: '20px'
                            }}>

                                <div>
                                    Showing {startIndex + 1} to {
                                        Math.min(startIndex + itemsPerPage, sortedPages.length)
                                    } of {sortedPages.length} pages
                                </div>

                                <div style={{
                                    display: 'flex',
                                    gap: '8px',
                                    alignItems: 'center',
                                    flexWrap: 'wrap'
                                }}>

                                    <select
                                        value={itemsPerPage}
                                        onChange={(e) => {
                                            setItemsPerPage(Number(e.target.value));
                                            setCurrentPage(1);
                                            setSelectedPages([]);
                                        }}
                                        style={{
                                            padding: '8px',
                                            border: '1px solid #ddd',
                                            borderRadius: '5px'
                                        }}
                                    >
                                        <option value={5}>5 per page</option>
                                        <option value={10}>10 per page</option>
                                        <option value={20}>20 per page</option>
                                    </select>

                                    <button
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                    >
                                        Previous
                                    </button>

                                    <span>
                                        Page {currentPage} of {totalPages}
                                    </span>

                                    <button
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage(currentPage + 1)}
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

export default Pages;


import { useEffect, useState } from 'react';
import axios from 'axios';

import Sidebar from '../components/Sidebar';
import '../styles/Pages.css';

function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState(null);

    const fetchCategories = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/categories',
                { withCredentials: true }
            );

            setCategories(response.data.categories || []);

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load categories.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const resetForm = () => {
        setName('');
        setDescription('');
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const categoryData = {
            name,
            description
        };

        try {
            if (editingId) {
                await axios.put(
                    `http://localhost:5000/api/categories/${editingId}`,
                    categoryData,
                    { withCredentials: true }
                );

                setMessage('Category updated successfully!');
            } else {
                await axios.post(
                    'http://localhost:5000/api/categories',
                    categoryData,
                    { withCredentials: true }
                );

                setMessage('Category created successfully!');
            }

            resetForm();
            await fetchCategories();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Something went wrong.'
            );
        }
    };

    const handleEdit = (category) => {
        setName(category.name);
        setDescription(category.description || '');
        setEditingId(category.id);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this category?'
        );

        if (!confirmDelete) return;

        setMessage('');

        try {
            await axios.delete(
                `http://localhost:5000/api/categories/${id}`,
                { withCredentials: true }
            );

            setMessage('Category deleted successfully!');

            if (editingId === id) {
                resetForm();
            }

            await fetchCategories();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete category.'
            );
        }
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="pages-main">

                <div className="pages-header">
                    <div>
                        <h1>Categories Management</h1>
                        <p>Organize your blog posts into categories.</p>
                    </div>

                    <div className="pages-count">
                        Total Categories: {categories.length}
                    </div>
                </div>

                {message && (
                    <div className="pages-message">
                        {message}
                    </div>
                )}

                <section className="pages-form-card">

                    <div className="pages-card-heading">
                        <h2>
                            {editingId ? 'Edit Category' : 'Add New Category'}
                        </h2>

                        <p>
                            Add or update your website categories.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="pages-field">
                            <label>Category Name</label>

                            <input
                                type="text"
                                placeholder="Enter category name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="pages-field">
                            <label>Description</label>

                            <textarea
                                rows="4"
                                placeholder="Enter category description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <div className="pages-form-actions">

                            <button type="submit" className="pages-submit">
                                {editingId ? 'Update Category' : 'Add Category'}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="pages-cancel"
                                    onClick={resetForm}
                                >
                                    Cancel Edit
                                </button>
                            )}

                        </div>

                    </form>
                </section>

                <section className="pages-table-card">

                    <div className="pages-card-heading">
                        <h2>All Categories</h2>
                        <p>View and manage your existing categories.</p>
                    </div>

                    {loading ? (
                        <p className="pages-empty">Loading categories...</p>
                    ) : categories.length === 0 ? (
                        <p className="pages-empty">
                            No categories found. Add your first category above!
                        </p>
                    ) : (
                        <div className="pages-table-wrapper">

                            <table className="pages-table">

                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Slug</th>
                                        <th>Description</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {categories.map((category) => (
                                        <tr key={category.id}>

                                            <td className="page-title-cell">
                                                {category.name}
                                            </td>

                                            <td>{category.slug}</td>

                                            <td>
                                                {category.description || '-'}
                                            </td>

                                            <td>
                                                <div className="page-actions">

                                                    <button
                                                        className="page-edit-button"
                                                        onClick={() => handleEdit(category)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="page-delete-button"
                                                        onClick={() => handleDelete(category.id)}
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

                </section>

            </main>
        </div>
    );
}

export default Categories;

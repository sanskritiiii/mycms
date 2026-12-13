import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import '../styles/Users.css';

function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'author'
    });

    const API_URL = 'http://localhost:5000/api/users';

    const fetchUsers = async () => {
        try {
            const response = await axios.get(API_URL, {
                withCredentials: true
            });

            setUsers(response.data.users);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to fetch users.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            password: '',
            role: 'author'
        });

        setEditingId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            if (editingId) {
                await axios.put(
                    `${API_URL}/${editingId}`,
                    formData,
                    { withCredentials: true }
                );

                setMessage('User updated successfully!');
            } else {
                await axios.post(
                    API_URL,
                    formData,
                    { withCredentials: true }
                );

                setMessage('User added successfully!');
            }

            resetForm();
            fetchUsers();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Something went wrong.'
            );
        }
    };

    const handleEdit = (user) => {
        setFormData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role
        });

        setEditingId(user.id);
        setShowForm(true);
        setMessage('');
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this user?'
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(`${API_URL}/${id}`, {
                withCredentials: true
            });

            setMessage('User deleted successfully!');
            fetchUsers();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete user.'
            );
        }
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="admin-content users-content">
                <div className="users-header">
                    <div>
                        <h1>Users</h1>
                        <p>Manage your website users.</p>
                    </div>

                    <button
                        className="add-user-btn"
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                            setMessage('');
                        }}
                    >
                        + Add New User
                    </button>
                </div>

                {message && (
                    <div className="users-message">
                        {message}
                    </div>
                )}

                {showForm && (
                    <div className="user-form-card">
                        <h2>
                            {editingId ? 'Edit User' : 'Add New User'}
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div className="user-form-grid">
                                <div className="user-form-group">
                                    <label>Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter name"
                                        required
                                    />
                                </div>

                                <div className="user-form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter email"
                                        required
                                    />
                                </div>

                                <div className="user-form-group">
                                    <label>
                                        Password
                                        {editingId && ' (Leave blank to keep current password)'}
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder={
                                            editingId
                                                ? 'Enter new password'
                                                : 'Enter password'
                                        }
                                        required={!editingId}
                                        minLength={6}
                                    />
                                </div>

                                <div className="user-form-group">
                                    <label>Role</label>
                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="editor">Editor</option>
                                        <option value="author">Author</option>
                                    </select>
                                </div>
                            </div>

                            <div className="user-form-actions">
                                <button type="submit" className="save-user-btn">
                                    {editingId ? 'Update User' : 'Add User'}
                                </button>

                                <button
                                    type="button"
                                    className="cancel-user-btn"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="users-table-card">
                    <h2>All Users</h2>

                    {loading ? (
                        <p>Loading users...</p>
                    ) : (
                        <div className="users-table-wrapper">
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Created At</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.length > 0 ? (
                                        users.map((user) => (
                                            <tr key={user.id}>
                                                <td>{user.id}</td>
                                                <td>{user.name}</td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <span className={`user-role ${user.role}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td>
                                                    {new Date(user.created_at).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    <div className="user-actions">
                                                        <button
                                                            className="edit-user-btn"
                                                            onClick={() => handleEdit(user)}
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            className="delete-user-btn"
                                                            onClick={() => handleDelete(user.id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6">
                                                No users found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default Users;
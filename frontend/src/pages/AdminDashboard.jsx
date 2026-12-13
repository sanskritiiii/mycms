
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import Sidebar from '../components/Sidebar';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [counts, setCounts] = useState({
        pages: 0,
        posts: 0,
        categories: 0,
        users: 0
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const authResponse = await axios.get(
                    'http://localhost:5000/api/auth/me',
                    { withCredentials: true }
                );

                setUser(authResponse.data.user);

                const statsResponse = await axios.get(
                    'http://localhost:5000/api/dashboard',
                    { withCredentials: true }
                );

                if (statsResponse.data.success) {
                    setCounts(statsResponse.data.counts);
                }

            } catch (error) {
                if (error.response?.status === 401) {
                    navigate('/login');
                } else {
                    console.error('Dashboard Error:', error);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <h3>Loading Dashboard...</h3>
            </div>
        );
    }

    return (
        <div className="admin-layout">

            <Sidebar />

            <main className="dashboard-main">

                <div className="dashboard-header">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Welcome back, {user?.name}!</p>
                    </div>

                    <div className="admin-profile">
                        <div className="profile-avatar">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        <span>{user?.name}</span>
                    </div>
                </div>

                <section className="dashboard-welcome">
                    <h2>Welcome to MyCMS Admin Panel</h2>
                    <p>
                        Manage your website content, pages, posts and users
                        from one place.
                    </p>
                </section>

                <section className="dashboard-stats">

                    <div className="stat-card">
                        <div className="stat-icon pages-icon">P</div>
                        <div>
                            <p>Total Pages</p>
                            <h2>{counts.pages}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon posts-icon">B</div>
                        <div>
                            <p>Total Posts</p>
                            <h2>{counts.posts}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon categories-icon">C</div>
                        <div>
                            <p>Categories</p>
                            <h2>{counts.categories}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon users-icon">U</div>
                        <div>
                            <p>Total Users</p>
                            <h2>{counts.users}</h2>
                        </div>
                    </div>

                </section>

            </main>

        </div>
    );
}

export default AdminDashboard;

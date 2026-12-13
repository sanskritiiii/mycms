
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Sidebar.css';

function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try {
            await axios.post(
                'http://localhost:5000/api/auth/logout',
                {},
                { withCredentials: true }
            );

            navigate('/login');
        } catch (error) {
            console.log('Logout failed:', error);
        }
    };

    const menuItems = [
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Pages', path: '/pages' },
        { name: 'Posts', path: '/posts' },
        { name: 'Forms', path: '/forms' },
        { name: 'Categories', path: '/categories' },
        { name: 'Media', path: '/media' },
        { name: 'Users', path: '/users' },
        { name: 'Settings', path: '/settings' }
    ];

    return (
        <aside className="admin-sidebar">
            <div className="sidebar-logo">MyCMS</div>

            <div className="sidebar-divider"></div>

            <nav className="sidebar-menu">
                <p className="sidebar-heading">MAIN MENU</p>

                {menuItems.map((item) => (
                    <div
                        key={item.path}
                        className={`sidebar-item ${
                            location.pathname === item.path ||
                            location.pathname.startsWith(item.path + '/')
                                ? 'active'
                                : ''
                        }`}
                        onClick={() => navigate(item.path)}
                    >
                        {item.name}
                    </div>
                ))}

                <div
                    className={`sidebar-item ${
                        location.pathname === '/site' ? 'active' : ''
                    }`}
                    onClick={() => navigate('/site')}
                >
                    View Site ↗
                </div>
            </nav>

            <div className="sidebar-bottom">
                <button className="sidebar-logout" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;

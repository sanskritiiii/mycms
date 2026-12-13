
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Pages from './pages/Pages';
import PageEditor from './pages/PageEditor';
import Posts from './pages/Posts';
import PostEditor from './pages/PostEditor';
import Categories from './pages/Categories';
import Media from './pages/Media';
import Users from './pages/Users';
import Settings from './pages/Settings';
import Forms from './pages/Forms';
import FormEditor from './pages/FormEditor';

import PublicHome from './pages/PublicHome';
import PublicPage from './pages/PublicPage';
import PublicPost from './pages/PublicPost';

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Main URL opens Admin Dashboard */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />

                {/* Admin Panel */}
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<AdminDashboard />} />

                {/* Pages Management */}
                <Route path="/pages" element={<Pages />} />
                <Route path="/pages/new" element={<PageEditor />} />
                <Route path="/pages/edit/:id" element={<PageEditor />} />

                {/* Posts Management */}
                <Route path="/posts" element={<Posts />} />
                <Route path="/posts/new" element={<PostEditor />} />
                <Route path="/posts/edit/:id" element={<PostEditor />} />

                {/* Categories Management */}
                <Route path="/categories" element={<Categories />} />

                {/* Media Library */}
                <Route path="/media" element={<Media />} />

                {/* Users Management */}
                <Route path="/users" element={<Users />} />

                {/* Settings Management */}
                <Route path="/settings" element={<Settings />} />

                {/* Forms Management */}
                <Route path="/forms" element={<Forms />} />
                <Route path="/forms/create" element={<FormEditor />} />
                <Route path="/forms/edit/:id" element={<FormEditor />} />

                {/* Public Website */}
                <Route path="/site" element={<PublicHome />} />
                <Route path="/page/:slug" element={<PublicPage />} />
                <Route path="/post/:slug" element={<PublicPost />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;

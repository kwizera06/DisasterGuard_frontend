import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiBell, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './TopBar.css';

function TopBar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        // Navigate to incidents page with search pre-filled (primary use case)
        navigate(`/incidents?search=${encodeURIComponent(searchQuery.trim())}`);
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="topbar">
            <div className="topbar-search">
                <form onSubmit={handleSearch}>
                    <FiSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search incidents, resources, users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </form>
            </div>

            <div className="topbar-actions">
                <button className="topbar-btn">
                    <FiBell />
                    <span className="badge">3</span>
                </button>

                <div className="user-menu">
                    <button
                        className="user-menu-btn"
                        onClick={() => setShowDropdown(!showDropdown)}
                    >
                        <div className="user-avatar">
                            <FiUser />
                        </div>
                        <div className="user-info">
                            <span className="user-name">{user?.firstName} {user?.lastName}</span>
                            <span className="user-role">{user?.roles?.[0]?.name?.replace('ROLE_', '')}</span>
                        </div>
                    </button>

                    {showDropdown && (
                        <div className="user-dropdown">
                            <button onClick={() => navigate('/profile')}>Profile</button>
                            <button onClick={() => navigate('/settings')}>Settings</button>
                            <button onClick={handleLogout}>Logout</button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default TopBar;

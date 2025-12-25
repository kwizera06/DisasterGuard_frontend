import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    FiHome, FiAlertCircle, FiPackage, FiUsers, FiUserCheck,
    FiClipboard, FiMapPin, FiSettings, FiLogOut, FiMenu, FiX, FiShield
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

function Sidebar() {
    const { user, logout, hasRole } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const menuItems = [
        { path: '/dashboard', icon: <FiHome />, label: 'Dashboard', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER', 'ROLE_VICTIM'] },
        { path: '/incidents', icon: <FiAlertCircle />, label: 'Incidents', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER', 'ROLE_VICTIM'] },
        { path: '/resources', icon: <FiPackage />, label: 'Resources', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER'] },
        { path: '/volunteers', icon: <FiUserCheck />, label: 'Volunteers', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR'] },
        { path: '/assignments', icon: <FiClipboard />, label: 'Assignments', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER'] },
        { path: '/users', icon: <FiUsers />, label: 'Users', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR'] },
        // Locations management (Rwanda hierarchy) – visible to Admins and Coordinators
        { path: '/locations', icon: <FiMapPin />, label: 'Locations', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR'] },
        { path: '/profile', icon: <FiSettings />, label: 'Profile', roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER', 'ROLE_VICTIM'] },
    ];

    const visibleMenuItems = menuItems.filter(item =>
        item.roles.some(role => hasRole(role))
    );

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <>
            {/* Mobile Toggle */}
            <button className="sidebar-toggle" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? <FiX /> : <FiMenu />}
            </button>

            {/* Sidebar */}
            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <Link to="/dashboard" className="sidebar-logo">
                        <FiShield className="logo-icon" />
                        <span className="logo-text">DisasterGuard</span>
                    </Link>
                </div>

                <nav className="sidebar-nav">
                    {visibleMenuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
                            onClick={() => setIsOpen(false)}
                        >
                            <span className="sidebar-icon">{item.icon}</span>
                            <span className="sidebar-label">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <button className="sidebar-item logout-btn" onClick={handleLogout}>
                        <span className="sidebar-icon"><FiLogOut /></span>
                        <span className="sidebar-label">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)}></div>}
        </>
    );
}

export default Sidebar;

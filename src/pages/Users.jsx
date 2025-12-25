import { useState, useEffect } from 'react';
import { FiUsers, FiSearch, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import userService from '../services/userService';
import '../pages/Incidents.css';

function Users() {
    const { hasRole } = useAuth();
    // State for data and pagination
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    });

    // Services
    const fetchUsers = async () => {
        setLoading(true);
        try {
            let response;
            if (searchQuery) {
                response = await userService.search(searchQuery, {
                    page: pagination.page,
                    size: pagination.size
                });
            } else {
                response = await userService.getAll({
                    page: pagination.page,
                    size: pagination.size
                });
            }

            setUsers(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchUsers();
        }, 300); // Debounce search
        return () => clearTimeout(timeoutId);
    }, [pagination.page, searchQuery]);

    const handleDelete = async (user) => {
        if (window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
            try {
                await userService.delete(user.id);
                fetchUsers(); // Refresh list
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Failed to delete user');
            }
        }
    };

    const canManage = hasRole('ROLE_ADMIN');

    if (loading && users.length === 0) {
        return <div className="page-loading">Loading users...</div>;
    }

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1><FiUsers style={{ display: 'inline', marginRight: '0.5rem' }} />Users</h1>
                    <p className="page-subtitle">Manage system users and permissions</p>
                </div>
            </div>

            <div className="page-filters">
                <div className="search-box">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Search users by name or email..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPagination(prev => ({ ...prev, page: 0 })); // Reset to first page
                        }}
                    />
                </div>
            </div>

            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length > 0 ? (
                            users.map((user) => (
                                <tr key={user.id}>
                                    <td><strong>{user.firstName} {user.lastName}</strong></td>
                                    <td>{user.email}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                            {(user.roles || []).map(role => (
                                                <span key={role.id || role.name || role} className={`badge badge-${(role.name || role).replace('ROLE_', '').toLowerCase()}`}>
                                                    {(role.name || role).replace('ROLE_', '')}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{
                                            color: user.enabled ? 'var(--success)' : 'var(--gray)',
                                            fontWeight: 600,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '0.25rem'
                                        }}>
                                            <span style={{
                                                width: '8px',
                                                height: '8px',
                                                borderRadius: '50%',
                                                backgroundColor: user.enabled ? 'var(--success)' : 'var(--gray)'
                                            }}></span>
                                            {user.enabled ? 'Active' : 'Disabled'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            {canManage && (
                                                <>
                                                    <button
                                                        className="action-btn delete"
                                                        title="Delete"
                                                        onClick={() => handleDelete(user)}
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                                    No users found matching your search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Simple Pagination Controls */}
            {pagination.totalPages > 1 && (
                <div className="pagination">
                    <button
                        disabled={pagination.page === 0}
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    >
                        Previous
                    </button>
                    <span>Page {pagination.page + 1} of {pagination.totalPages}</span>
                    <button
                        disabled={pagination.page >= pagination.totalPages - 1}
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}

export default Users;

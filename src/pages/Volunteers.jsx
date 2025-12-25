import { useState, useEffect } from 'react';
import { FiSearch, FiEdit, FiTrash2, FiEye, FiUserCheck, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import VolunteerModal from '../components/modals/VolunteerModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import volunteerService from '../services/volunteerService';
import '../pages/Incidents.css';

function Volunteers() {
    const { hasRole } = useAuth();
    const [volunteers, setVolunteers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    });
    const [filters, setFilters] = useState({
        availability: '',
        verified: '',
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedVolunteer, setSelectedVolunteer] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery.trim()) {
                handleSearch();
            } else {
                fetchVolunteers();
            }
        }, 300);
        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pagination.page, filters, searchQuery]);

    const fetchVolunteers = async () => {
        setLoading(true);
        try {
            const response = await volunteerService.getAll({
                page: pagination.page,
                size: pagination.size,
                ...filters,
            });

            setVolunteers(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error fetching volunteers:', error);
            setVolunteers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            fetchVolunteers();
            return;
        }

        setLoading(true);
        try {
            const response = await volunteerService.search(searchQuery, {
                page: pagination.page,
                size: pagination.size,
            });

            // Backend returns PagedResponse<VolunteerDTO> directly
            setVolunteers(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error searching volunteers:', error);
            setVolunteers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (id) => {
        try {
            await volunteerService.verify(id);
            fetchVolunteers();
        } catch (error) {
            console.error('Error verifying volunteer:', error);
        }
    };

    const handleEdit = (volunteer) => {
        setSelectedVolunteer(volunteer);
        setShowModal(true);
    };

    const handleDeleteClick = (volunteer) => {
        setSelectedVolunteer(volunteer);
        setShowDeleteDialog(true);
    };

    const handleSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            if (!selectedVolunteer) {
                alert('Cannot create volunteers directly. Volunteers are linked to user accounts.');
                setIsSubmitting(false);
                return;
            }

            const response = await volunteerService.update(selectedVolunteer.id, formData);

            if (response.success) {
                setShowModal(false);
                fetchVolunteers();
            } else {
                alert(response.message || 'Failed to update volunteer');
            }
        } catch (error) {
            console.error('Error updating volunteer:', error);
            alert(error.response?.data?.message || 'Failed to update volunteer');
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        setIsSubmitting(true);
        try {
            await volunteerService.delete(selectedVolunteer.id);
            setShowDeleteDialog(false);
            fetchVolunteers();
        } catch (error) {
            console.error('Error deleting volunteer:', error);
            alert('Failed to delete volunteer');
        } finally {
            setIsSubmitting(false);
        }
    };

    const canVerify = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canUpdate = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canDelete = hasRole('ROLE_ADMIN');

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1><FiUserCheck style={{ display: 'inline', marginRight: '0.5rem' }} />Volunteers</h1>
                    <p className="page-subtitle">Manage and verify disaster response volunteers</p>
                </div>
            </div>

            <div className="page-filters">
                <div className="search-box">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Search volunteers..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPagination(prev => ({ ...prev, page: 0 }));
                        }}
                    />
                    <Button variant="primary" size="sm" onClick={handleSearch}>
                        Search
                    </Button>
                </div>

                <div className="filter-group">
                    <select
                        value={filters.availability}
                        onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
                    >
                        <option value="">All Availability</option>
                        <option value="AVAILABLE">Available</option>
                        <option value="BUSY">Busy</option>
                        <option value="ON_LEAVE">On Leave</option>
                        <option value="UNAVAILABLE">Unavailable</option>
                    </select>

                    <select
                        value={filters.verified}
                        onChange={(e) => setFilters({ ...filters, verified: e.target.value })}
                    >
                        <option value="">All Verification</option>
                        <option value="true">Verified</option>
                        <option value="false">Not Verified</option>
                    </select>
                </div>
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="table-loading">
                        <div className="loading"></div>
                        <p>Loading volunteers...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Skills</th>
                                <th>Location</th>
                                <th>Availability</th>
                                <th>Verified</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {volunteers.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="no-data">
                                        {searchQuery
                                            ? `No volunteers found for "${searchQuery}"`
                                            : 'No volunteers found'}
                                    </td>
                                </tr>
                            ) : (
                                volunteers.map((volunteer) => (
                                    <tr key={volunteer.id}>
                                        <td><strong>{volunteer.firstName} {volunteer.lastName}</strong></td>
                                        <td>{volunteer.email}</td>
                                        <td>{volunteer.phone || 'N/A'}</td>
                                        <td>{volunteer.skills || 'N/A'}</td>
                                        <td>
                                            {volunteer.provinceName
                                                ? [
                                                    volunteer.provinceName,
                                                    volunteer.districtName,
                                                    volunteer.sectorName,
                                                    volunteer.cellName,
                                                    volunteer.villageName,
                                                ].filter(Boolean).join(' / ')
                                                : 'N/A'}
                                        </td>
                                        <td>
                                            <span className={`status-${volunteer.availability?.toLowerCase()}`}>
                                                {volunteer.availability}
                                            </span>
                                        </td>
                                        <td>
                                            {volunteer.verified ? (
                                                <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                                                    <FiCheckCircle style={{ display: 'inline', marginRight: '0.25rem' }} />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span style={{ color: 'var(--gray)' }}>Not Verified</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="action-btn view" title="View">
                                                    <FiEye />
                                                </button>
                                                {canUpdate && (
                                                    <button
                                                        className="action-btn edit"
                                                        title="Edit"
                                                        onClick={() => handleEdit(volunteer)}
                                                    >
                                                        <FiEdit />
                                                    </button>
                                                )}
                                                {canVerify && !volunteer.verified && (
                                                    <button
                                                        className="action-btn edit"
                                                        title="Verify"
                                                        onClick={() => handleVerify(volunteer.id)}
                                                    >
                                                        <FiCheckCircle />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        className="action-btn delete"
                                                        title="Delete"
                                                        onClick={() => handleDeleteClick(volunteer)}
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="pagination">
                <div className="pagination-info">
                    Showing {volunteers.length} of {pagination.totalElements} results
                </div>
                <div className="pagination-controls">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page === 0}
                        onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                    >
                        Previous
                    </Button>
                    <span className="page-numbers">
                        Page {pagination.page + 1} of {pagination.totalPages || 1}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page >= pagination.totalPages - 1}
                        onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                    >
                        Next
                    </Button>
                </div>
            </div>

            <VolunteerModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleSubmit}
                volunteer={selectedVolunteer}
                isLoading={isSubmitting}
            />

            <ConfirmDialog
                isOpen={showDeleteDialog}
                title="Delete Volunteer"
                message={`Are you sure you want to delete "${selectedVolunteer?.firstName} ${selectedVolunteer?.lastName}"? This action cannot be undone.`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteDialog(false)}
                isLoading={isSubmitting}
            />
        </div>
    );
}

export default Volunteers;

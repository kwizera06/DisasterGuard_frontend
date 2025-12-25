import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FiPlus, FiSearch, FiFilter, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import IncidentModal from '../components/modals/IncidentModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import incidentService from '../services/incidentService';
import './Incidents.css';

function Incidents() {
    const { hasRole } = useAuth();
    const location = useLocation();
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    });
    const [filters, setFilters] = useState({
        status: '',
        type: '',
        severity: '',
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedIncident, setSelectedIncident] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // If navigated from global search, read ?search=...
        const params = new URLSearchParams(location.search);
        const q = params.get('search') || '';
        setSearchQuery(q);
        setPagination(prev => ({ ...prev, page: 0 }));
    }, [location.search]);

    useEffect(() => {
        // Auto-fetch as filters/pagination/search change (debounced)
        const timeoutId = setTimeout(() => {
            if (searchQuery.trim()) {
                handleSearch();
            } else {
                fetchIncidents();
            }
        }, 300);
        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pagination.page, pagination.size, filters, searchQuery]);

    const fetchIncidents = async () => {
        setLoading(true);
        try {
            const response = await incidentService.getAll({
                page: pagination.page,
                size: pagination.size,
                ...filters,
            });

            // Response is PagedResponse directly, not wrapped in ApiResponse
            setIncidents(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error fetching incidents:', error);
            setIncidents([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            fetchIncidents();
            return;
        }

        setLoading(true);
        try {
            const response = await incidentService.search(searchQuery, {
                page: pagination.page,
                size: pagination.size,
            });

            // Response is PagedResponse directly
            setIncidents(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error searching incidents:', error);
            setIncidents([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedIncident(null);
        setShowModal(true);
    };

    const handleEdit = (incident) => {
        setSelectedIncident(incident);
        setShowModal(true);
    };

    const handleDeleteClick = (incident) => {
        setSelectedIncident(incident);
        setShowDeleteDialog(true);
    };

    const handleSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            let response;
            if (selectedIncident) {
                response = await incidentService.update(selectedIncident.id, formData);
            } else {
                response = await incidentService.create(formData);
            }

            // Response is ApiResponse with success/message/data structure
            if (response.success) {
                setShowModal(false);
                fetchIncidents();
            } else {
                alert(response.message || 'Failed to save incident');
            }
        } catch (error) {
            console.error('Error saving incident:', error);
            alert(error.response?.data?.message || 'Failed to save incident');
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        setIsSubmitting(true);
        try {
            await incidentService.delete(selectedIncident.id);
            setShowDeleteDialog(false);
            fetchIncidents();
        } catch (error) {
            console.error('Error deleting incident:', error);
            alert('Failed to delete incident');
        } finally {
            setIsSubmitting(false);
        }
    };

    const canCreate = hasRole('ROLE_VICTIM') || hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canUpdate = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canDelete = hasRole('ROLE_ADMIN');

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1>Incidents</h1>
                    <p className="page-subtitle">Manage and track emergency incidents</p>
                </div>
                {canCreate && (
                    <Button variant="primary" icon={<FiPlus />} onClick={handleCreate}>
                        Report Incident
                    </Button>
                )}
            </div>

            {/* Filters & Search */}
            <div className="page-filters">
                <div className="search-box">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Search incidents..."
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
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="">All Status</option>
                        <option value="REPORTED">Reported</option>
                        <option value="ACKNOWLEDGED">Acknowledged</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                    </select>

                    <select
                        value={filters.type}
                        onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    >
                        <option value="">All Types</option>
                        <option value="FLOOD">Flood</option>
                        <option value="FIRE">Fire</option>
                        <option value="EARTHQUAKE">Earthquake</option>
                        <option value="LANDSLIDE">Landslide</option>
                        <option value="EPIDEMIC">Epidemic</option>
                    </select>

                    <select
                        value={filters.severity}
                        onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                    >
                        <option value="">All Severity</option>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="table-container">
                {loading ? (
                    <div className="table-loading">
                        <div className="loading"></div>
                        <p>Loading incidents...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Description</th>
                                <th>Severity</th>
                                <th>Status</th>
                                <th>Location</th>
                                <th>Reported Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {incidents.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="no-data">
                                        {searchQuery
                                            ? `No incidents found for "${searchQuery}"`
                                            : 'No incidents found'}
                                    </td>
                                </tr>
                            ) : (
                                incidents.map((incident) => (
                                    <tr key={incident.id}>
                                        <td>
                                            <span className={`badge badge-${incident.type?.toLowerCase()}`}>
                                                {incident.type}
                                            </span>
                                        </td>
                                        <td>{incident.description}</td>
                                        <td>
                                            <span className={`severity-${incident.severity?.toLowerCase()}`}>
                                                {incident.severity}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-${incident.status?.toLowerCase()}`}>
                                                {incident.status}
                                            </span>
                                        </td>
                                        <td>
                                            {incident.provinceName
                                                ? [
                                                    incident.provinceName,
                                                    incident.districtName,
                                                ].filter(Boolean).join(' / ')
                                                : 'N/A'}
                                        </td>
                                        <td>{new Date(incident.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="action-btn view" title="View">
                                                    <FiEye />
                                                </button>
                                                {canUpdate && (
                                                    <button
                                                        className="action-btn edit"
                                                        title="Edit"
                                                        onClick={() => handleEdit(incident)}
                                                    >
                                                        <FiEdit />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        className="action-btn delete"
                                                        title="Delete"
                                                        onClick={() => handleDeleteClick(incident)}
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

            {/* Pagination */}
            <div className="pagination">
                <div className="pagination-info">
                    Showing {incidents.length} of {pagination.totalElements} results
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

            {/* Modals */}
            <IncidentModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleSubmit}
                incident={selectedIncident}
                isLoading={isSubmitting}
            />

            <ConfirmDialog
                isOpen={showDeleteDialog}
                title="Delete Incident"
                message={`Are you sure you want to delete "${selectedIncident?.title}"? This action cannot be undone.`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteDialog(false)}
                isLoading={isSubmitting}
            />
        </div>
    );
}

export default Incidents;

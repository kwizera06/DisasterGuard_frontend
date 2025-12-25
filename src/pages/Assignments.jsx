import { useState, useEffect } from 'react';
import { FiPlus, FiSearch, FiEdit, FiTrash2, FiEye, FiClipboard } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import AssignmentModal from '../components/modals/AssignmentModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import assignmentService from '../services/assignmentService';
import volunteerService from '../services/volunteerService';
import incidentService from '../services/incidentService';
import '../pages/Incidents.css';

function Assignments() {
    const { hasRole } = useAuth();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    });
    const [filters, setFilters] = useState({
        status: '',
    });
    const [showModal, setShowModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [volunteers, setVolunteers] = useState([]);
    const [incidents, setIncidents] = useState([]);

    useEffect(() => {
        fetchVolunteersAndIncidents();
    }, []);

    useEffect(() => {
        fetchAssignments();
    }, [pagination.page, filters]);

    const fetchVolunteersAndIncidents = async () => {
        try {
            const [volsRes, incsRes] = await Promise.all([
                volunteerService.getAll({ page: 0, size: 1000 }),
                incidentService.getAll({ page: 0, size: 1000 })
            ]);
            setVolunteers(volsRes.content || []);
            setIncidents(incsRes.content || []);
        } catch (error) {
            console.error('Error fetching volunteers and incidents:', error);
        }
    };

    const fetchAssignments = async () => {
        setLoading(true);
        try {
            const response = await assignmentService.getAll({
                page: pagination.page,
                size: pagination.size,
                ...filters,
            });

            setAssignments(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error fetching assignments:', error);
            setAssignments([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedAssignment(null);
        setShowModal(true);
    };

    const handleEdit = (assignment) => {
        setSelectedAssignment(assignment);
        setShowModal(true);
    };

    const handleDeleteClick = (assignment) => {
        setSelectedAssignment(assignment);
        setShowDeleteDialog(true);
    };

    const handleSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            let response;
            if (selectedAssignment) {
                response = await assignmentService.update(selectedAssignment.id, formData);
            } else {
                response = await assignmentService.create(formData);
            }

            if (response.success) {
                setShowModal(false);
                fetchAssignments();
            } else {
                alert(response.message || 'Failed to save assignment');
            }
        } catch (error) {
            console.error('Error saving assignment:', error);
            alert(error.response?.data?.message || 'Failed to save assignment');
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        setIsSubmitting(true);
        try {
            await assignmentService.delete(selectedAssignment.id);
            setShowDeleteDialog(false);
            fetchAssignments();
        } catch (error) {
            console.error('Error deleting assignment:', error);
            alert('Failed to delete assignment');
        } finally {
            setIsSubmitting(false);
        }
    };

    const canCreate = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canUpdate = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN') || hasRole('ROLE_VOLUNTEER');
    const canDelete = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1><FiClipboard style={{ display: 'inline', marginRight: '0.5rem' }} />Assignments</h1>
                    <p className="page-subtitle">Manage volunteer assignments to incidents</p>
                </div>
                {canCreate && (
                    <Button variant="primary" icon={<FiPlus />} onClick={handleCreate}>
                        Create Assignment
                    </Button>
                )}
            </div>

            <div className="page-filters">
                <div className="filter-group">
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="">All Status</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="ACCEPTED">Accepted</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                        <option value="DECLINED">Declined</option>
                    </select>
                </div>
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="table-loading">
                        <div className="loading"></div>
                        <p>Loading assignments...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Volunteer</th>
                                <th>Incident</th>
                                <th>Assigned Date</th>
                                <th>Status</th>
                                <th>Notes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignments.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="no-data">No assignments found</td>
                                </tr>
                            ) : (
                                assignments.map((assignment) => (
                                    <tr key={assignment.id}>
                                        <td><strong>{assignment.volunteerName}</strong></td>
                                        <td>{assignment.incidentTitle || 'N/A'}</td>
                                        <td>{new Date(assignment.assignedDate).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`status-${assignment.status?.toLowerCase()}`}>
                                                {assignment.status}
                                            </span>
                                        </td>
                                        <td>{assignment.notes?.substring(0, 40) || 'No notes'}</td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="action-btn view" title="View">
                                                    <FiEye />
                                                </button>
                                                {canUpdate && (
                                                    <button
                                                        className="action-btn edit"
                                                        title="Edit"
                                                        onClick={() => handleEdit(assignment)}
                                                    >
                                                        <FiEdit />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        className="action-btn delete"
                                                        title="Delete"
                                                        onClick={() => handleDeleteClick(assignment)}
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
                    Showing {assignments.length} of {pagination.totalElements} results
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

            <AssignmentModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleSubmit}
                assignment={selectedAssignment}
                isLoading={isSubmitting}
                volunteers={volunteers}
                incidents={incidents}
            />

            <ConfirmDialog
                isOpen={showDeleteDialog}
                title="Delete Assignment"
                message="Are you sure you want to delete this assignment? This action cannot be undone."
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteDialog(false)}
                isLoading={isSubmitting}
            />
        </div>
    );
}

export default Assignments;

import { useState, useEffect } from 'react';
import { FiPlus, FiSearch, FiEdit, FiTrash2, FiEye, FiPackage } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import ResourceModal from '../components/modals/ResourceModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import resourceService from '../services/resourceService';
import '../pages/Incidents.css';

function Resources() {
    const { hasRole } = useAuth();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    });
    const [filters, setFilters] = useState({
        type: '',
        status: '',
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedResource, setSelectedResource] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery.trim()) {
                handleSearch();
            } else {
                fetchResources();
            }
        }, 300);
        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pagination.page, filters, searchQuery]);

    const fetchResources = async () => {
        setLoading(true);
        try {
            const response = await resourceService.getAll({
                page: pagination.page,
                size: pagination.size,
                ...filters,
            });

            setResources(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error fetching resources:', error);
            setResources([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            fetchResources();
            return;
        }

        setLoading(true);
        try {
            const response = await resourceService.search(searchQuery, {
                page: pagination.page,
                size: pagination.size,
            });

            // Backend returns PagedResponse<Resource> directly
            setResources(response.content || []);
            setPagination(prev => ({
                ...prev,
                totalPages: response.totalPages || 0,
                totalElements: response.totalElements || 0,
            }));
        } catch (error) {
            console.error('Error searching resources:', error);
            setResources([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedResource(null);
        setShowModal(true);
    };

    const handleEdit = (resource) => {
        setSelectedResource(resource);
        setShowModal(true);
    };

    const handleDeleteClick = (resource) => {
        setSelectedResource(resource);
        setShowDeleteDialog(true);
    };

    const handleSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            let response;
            if (selectedResource) {
                response = await resourceService.update(selectedResource.id, formData);
            } else {
                response = await resourceService.create(formData);
            }

            if (response.success) {
                setShowModal(false);
                fetchResources();
            } else {
                alert(response.message || 'Failed to save resource');
            }
        } catch (error) {
            console.error('Error saving resource:', error);
            alert(error.response?.data?.message || 'Failed to save resource');
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        setIsSubmitting(true);
        try {
            await resourceService.delete(selectedResource.id);
            setShowDeleteDialog(false);
            fetchResources();
        } catch (error) {
            console.error('Error deleting resource:', error);
            alert('Failed to delete resource');
        } finally {
            setIsSubmitting(false);
        }
    };

    const canCreate = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canUpdate = hasRole('ROLE_COORDINATOR') || hasRole('ROLE_ADMIN');
    const canDelete = hasRole('ROLE_ADMIN');

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1><FiPackage style={{ display: 'inline', marginRight: '0.5rem' }} />Resources</h1>
                    <p className="page-subtitle">Manage disaster response resources and supplies</p>
                </div>
                {canCreate && (
                    <Button variant="primary" icon={<FiPlus />} onClick={handleCreate}>
                        Add Resource
                    </Button>
                )}
            </div>

            <div className="page-filters">
                <div className="search-box">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Search resources..."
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
                        value={filters.type}
                        onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    >
                        <option value="">All Types</option>
                        <option value="MEDICAL">Medical</option>
                        <option value="FOOD">Food</option>
                        <option value="WATER">Water</option>
                        <option value="SHELTER">Shelter</option>
                        <option value="CLOTHING">Clothing</option>
                        <option value="EQUIPMENT">Equipment</option>
                    </select>

                    <select
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="">All Status</option>
                        <option value="AVAILABLE">Available</option>
                        <option value="IN_USE">In Use</option>
                        <option value="DEPLETED">Depleted</option>
                        <option value="MAINTENANCE">Maintenance</option>
                    </select>
                </div>
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="table-loading">
                        <div className="loading"></div>
                        <p>Loading resources...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Available</th>
                                <th>Status</th>
                                <th>Location</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resources.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="no-data">
                                        {searchQuery
                                            ? `No resources found for "${searchQuery}"`
                                            : 'No resources found'}
                                    </td>
                                </tr>
                            ) : (
                                resources.map((resource) => (
                                    <tr key={resource.id}>
                                        <td><strong>{resource.name}</strong></td>
                                        <td>
                                            <span className={`badge badge-${resource.type?.toLowerCase()}`}>
                                                {resource.type}
                                            </span>
                                        </td>
                                        <td>{resource.quantity}</td>
                                        <td>{resource.availableQuantity}</td>
                                        <td>
                                            <span className={`status-${resource.status?.toLowerCase()}`}>
                                                {resource.status}
                                            </span>
                                        </td>
                                        <td>{resource.province?.name || 'N/A'}</td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="action-btn view" title="View">
                                                    <FiEye />
                                                </button>
                                                {canUpdate && (
                                                    <button
                                                        className="action-btn edit"
                                                        title="Edit"
                                                        onClick={() => handleEdit(resource)}
                                                    >
                                                        <FiEdit />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        className="action-btn delete"
                                                        title="Delete"
                                                        onClick={() => handleDeleteClick(resource)}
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
                    Showing {resources.length} of {pagination.totalElements} results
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

            <ResourceModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleSubmit}
                resource={selectedResource}
                isLoading={isSubmitting}
            />

            <ConfirmDialog
                isOpen={showDeleteDialog}
                title="Delete Resource"
                message={`Are you sure you want to delete "${selectedResource?.name}"? This action cannot be undone.`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteDialog(false)}
                isLoading={isSubmitting}
            />
        </div>
    );
}

export default Resources;

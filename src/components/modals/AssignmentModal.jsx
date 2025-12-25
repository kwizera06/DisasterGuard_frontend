import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import Button from '../common/Button';
import './IncidentModal.css';

function AssignmentModal({ isOpen, onClose, onSubmit, assignment, isLoading, volunteers, incidents }) {
    const [formData, setFormData] = useState({
        volunteerId: '',
        incidentId: '',
        status: 'PENDING',
        notes: '',
    });

    useEffect(() => {
        if (assignment) {
            setFormData({
                volunteerId: assignment.volunteer?.id || '',
                incidentId: assignment.incident?.id || '',
                status: assignment.status || 'PENDING',
                notes: assignment.notes || '',
            });
        }
    }, [assignment]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitData = {
            volunteer: { id: parseInt(formData.volunteerId) },
            incident: { id: parseInt(formData.incidentId) },
            status: formData.status,
            notes: formData.notes,
        };
        onSubmit(submitData);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content assignment-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} aria-label="Close" disabled={isLoading}>
                    <FiX />
                </button>

                <h2>{assignment ? 'Edit Assignment' : 'Create Assignment'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Volunteer *</label>
                        <select name="volunteerId" value={formData.volunteerId} onChange={handleChange} required>
                            <option value="">Select volunteer...</option>
                            {volunteers?.map((volunteer) => (
                                <option key={volunteer.id} value={volunteer.id}>
                                    {volunteer.firstName} {volunteer.lastName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Incident *</label>
                        <select name="incidentId" value={formData.incidentId} onChange={handleChange} required>
                            <option value="">Select incident...</option>
                            {incidents?.map((incident) => (
                                <option key={incident.id} value={incident.id}>
                                    {incident.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Status *</label>
                        <select name="status" value={formData.status} onChange={handleChange} required>
                            <option value="PENDING">Pending</option>
                            <option value="ACCEPTED">Accepted</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="Additional notes or instructions"
                            rows={4}
                        />
                    </div>

                    <div className="form-actions">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" loading={isLoading}>
                            {assignment ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AssignmentModal;

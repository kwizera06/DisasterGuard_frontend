import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import Input from '../common/Input';
import Button from '../common/Button';
import './IncidentModal.css';

function ResourceModal({ isOpen, onClose, onSubmit, resource, isLoading }) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        type: 'MEDICAL',
        quantity: 0,
        unit: '',
        status: 'AVAILABLE',
        storageLocation: '',
    });

    useEffect(() => {
        if (resource) {
            setFormData({
                name: resource.name || '',
                description: resource.description || '',
                type: resource.type || 'MEDICAL',
                quantity: resource.quantity || 0,
                unit: resource.unit || '',
                status: resource.status || 'AVAILABLE',
                storageLocation: resource.storageLocation || '',
            });
        }
    }, [resource]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'number' ? parseInt(value) || 0 : value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Set availableQuantity to quantity for new resources
        const submitData = { ...formData };
        if (!resource) {
            submitData.availableQuantity = submitData.quantity;
        }
        onSubmit(submitData);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content resource-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} aria-label="Close" disabled={isLoading}>
                    <FiX />
                </button>

                <h2>{resource ? 'Edit Resource' : 'Create Resource'}</h2>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter resource name"
                        required
                    />

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the resource"
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Type *</label>
                            <select name="type" value={formData.type} onChange={handleChange} required>
                                <option value="MEDICAL">Medical</option>
                                <option value="FOOD">Food</option>
                                <option value="WATER">Water</option>
                                <option value="SHELTER">Shelter</option>
                                <option value="CLOTHING">Clothing</option>
                                <option value="EQUIPMENT">Equipment</option>
                                <option value="VEHICLE">Vehicle</option>
                                <option value="PERSONNEL">Personnel</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Status *</label>
                            <select name="status" value={formData.status} onChange={handleChange} required>
                                <option value="AVAILABLE">Available</option>
                                <option value="IN_USE">In Use</option>
                                <option value="DEPLETED">Depleted</option>
                                <option value="MAINTENANCE">Maintenance</option>
                                <option value="RESERVED">Reserved</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <Input
                            label="Quantity"
                            name="quantity"
                            type="number"
                            value={formData.quantity}
                            onChange={handleChange}
                            min="0"
                            required
                        />

                        <Input
                            label="Unit"
                            name="unit"
                            value={formData.unit}
                            onChange={handleChange}
                            placeholder="e.g., boxes, liters"
                        />
                    </div>

                    <Input
                        label="Storage Location"
                        name="storageLocation"
                        value={formData.storageLocation}
                        onChange={handleChange}
                        placeholder="Enter storage location"
                    />

                    <div className="form-actions">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" loading={isLoading}>
                            {resource ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ResourceModal;

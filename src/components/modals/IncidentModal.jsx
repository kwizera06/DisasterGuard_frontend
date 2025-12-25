import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import Input from '../common/Input';
import Button from '../common/Button';
import locationService from '../../services/locationService';
import './IncidentModal.css';

function IncidentModal({ isOpen, onClose, onSubmit, incident, isLoading }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'FLOOD',
        severity: 'MEDIUM',
        status: 'REPORTED',
        provinceId: '',
        districtId: '',
        sectorId: '',
        cellId: '',
        villageId: '',
        exactLocation: '',
        affectedCount: 0,
    });

    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [cells, setCells] = useState([]);
    const [villages, setVillages] = useState([]);

    useEffect(() => {
        // Load provinces when modal opens
        if (isOpen) {
            locationService.getProvinces().then(setProvinces).catch(() => setProvinces([]));
        }

        if (incident) {
            setFormData({
                title: incident.title || '',
                description: incident.description || '',
                type: incident.type || 'FLOOD',
                severity: incident.severity || 'MEDIUM',
                status: incident.status || 'REPORTED',
                provinceId: incident.province?.id || '',
                districtId: incident.district?.id || '',
                sectorId: incident.sector?.id || '',
                cellId: incident.cell?.id || '',
                villageId: incident.village?.id || '',
                exactLocation: incident.exactLocation || '',
                affectedCount: incident.affectedCount || 0,
            });
        }
    }, [incident, isOpen]);

    const handleChange = async (e) => {
        const { name, value, type } = e.target;
        const parsedValue = type === 'number' ? parseInt(value) || 0 : value;

        // Handle cascading resets
        if (name === 'provinceId') {
            setFormData(prev => ({
                ...prev,
                provinceId: parsedValue,
                districtId: '',
                sectorId: '',
                cellId: '',
                villageId: '',
            }));
            if (parsedValue) {
                const list = await locationService.getDistrictsByProvince(parsedValue);
                setDistricts(list);
                setSectors([]);
                setCells([]);
                setVillages([]);
            } else {
                setDistricts([]);
                setSectors([]);
                setCells([]);
                setVillages([]);
            }
            return;
        }

        if (name === 'districtId') {
            setFormData(prev => ({
                ...prev,
                districtId: parsedValue,
                sectorId: '',
                cellId: '',
                villageId: '',
            }));
            if (parsedValue) {
                const list = await locationService.getSectorsByDistrict(parsedValue);
                setSectors(list);
                setCells([]);
                setVillages([]);
            } else {
                setSectors([]);
                setCells([]);
                setVillages([]);
            }
            return;
        }

        if (name === 'sectorId') {
            setFormData(prev => ({
                ...prev,
                sectorId: parsedValue,
                cellId: '',
                villageId: '',
            }));
            if (parsedValue) {
                const list = await locationService.getCellsBySector(parsedValue);
                setCells(list);
                setVillages([]);
            } else {
                setCells([]);
                setVillages([]);
            }
            return;
        }

        if (name === 'cellId') {
            setFormData(prev => ({
                ...prev,
                cellId: parsedValue,
                villageId: '',
            }));
            if (parsedValue) {
                const list = await locationService.getVillagesByCell(parsedValue);
                setVillages(list);
            } else {
                setVillages([]);
            }
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: parsedValue,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Map IDs into nested location objects expected by backend Incident entity
        const payload = {
            ...formData,
            province: formData.provinceId ? { id: formData.provinceId } : null,
            district: formData.districtId ? { id: formData.districtId } : null,
            sector: formData.sectorId ? { id: formData.sectorId } : null,
            cell: formData.cellId ? { id: formData.cellId } : null,
            village: formData.villageId ? { id: formData.villageId } : null,
        };
        onSubmit(payload);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content incident-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} aria-label="Close" disabled={isLoading}>
                    <FiX />
                </button>

                <h2>{incident ? 'Edit Incident' : 'Create Incident'}</h2>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter incident title"
                        required
                    />

                    <div className="form-group">
                        <label>Description *</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the incident"
                            rows={4}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Type *</label>
                            <select name="type" value={formData.type} onChange={handleChange} required>
                                <option value="FLOOD">Flood</option>
                                <option value="FIRE">Fire</option>
                                <option value="EARTHQUAKE">Earthquake</option>
                                <option value="LANDSLIDE">Landslide</option>
                                <option value="EPIDEMIC">Epidemic</option>
                                <option value="FAMINE">Famine</option>
                                <option value="CONFLICT">Conflict</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Severity *</label>
                            <select name="severity" value={formData.severity} onChange={handleChange} required>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Status *</label>
                            <select name="status" value={formData.status} onChange={handleChange} required>
                                <option value="REPORTED">Reported</option>
                                <option value="ACKNOWLEDGED">Acknowledged</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="RESOLVED">Resolved</option>
                                <option value="CLOSED">Closed</option>
                            </select>
                        </div>

                        <Input
                            label="Affected Count"
                            name="affectedCount"
                            type="number"
                            value={formData.affectedCount}
                            onChange={handleChange}
                            min="0"
                        />
                    </div>

                    {/* Rwanda location hierarchy */}
                    <div className="form-group">
                        <label>Location (Province &rarr; District &rarr; Sector &rarr; Cell &rarr; Village)</label>
                        <div className="location-row">
                            <select
                                name="provinceId"
                                value={formData.provinceId}
                                onChange={handleChange}
                            >
                                <option value="">Select Province</option>
                                {provinces.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                            <select
                                name="districtId"
                                value={formData.districtId}
                                onChange={handleChange}
                                disabled={!formData.provinceId}
                            >
                                <option value="">Select District</option>
                                {districts.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                            <select
                                name="sectorId"
                                value={formData.sectorId}
                                onChange={handleChange}
                                disabled={!formData.districtId}
                            >
                                <option value="">Select Sector</option>
                                {sectors.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            <select
                                name="cellId"
                                value={formData.cellId}
                                onChange={handleChange}
                                disabled={!formData.sectorId}
                            >
                                <option value="">Select Cell</option>
                                {cells.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <select
                                name="villageId"
                                value={formData.villageId}
                                onChange={handleChange}
                                disabled={!formData.cellId}
                            >
                                <option value="">Select Village</option>
                                {villages.map(v => (
                                    <option key={v.id} value={v.id}>{v.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <Input
                        label="Exact Location (Landmark / Description)"
                        name="exactLocation"
                        value={formData.exactLocation}
                        onChange={handleChange}
                        placeholder="e.g., Near XYZ school, house no. 12"
                    />

                    <div className="form-actions">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" loading={isLoading}>
                            {incident ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default IncidentModal;

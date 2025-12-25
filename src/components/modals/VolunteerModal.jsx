import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import Input from '../common/Input';
import Button from '../common/Button';
import locationService from '../../services/locationService';
import './IncidentModal.css';

function VolunteerModal({ isOpen, onClose, onSubmit, volunteer, isLoading }) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        skills: '',
        availability: 'AVAILABLE',
        emergencyContact: '',
        yearsExperience: '',
        provinceId: '',
        districtId: '',
        sectorId: '',
        cellId: '',
        villageId: '',
    });

    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [cells, setCells] = useState([]);
    const [villages, setVillages] = useState([]);

    useEffect(() => {
        if (isOpen) {
            locationService.getProvinces()
                .then(setProvinces)
                .catch(() => setProvinces([]));
        }
    }, [isOpen]);

    useEffect(() => {
        if (volunteer) {
            setFormData(prev => ({
                ...prev,
                firstName: volunteer.firstName || '',
                lastName: volunteer.lastName || '',
                email: volunteer.email || '',
                phone: volunteer.phone || '',
                skills: volunteer.skills || '',
                availability: volunteer.availability || 'AVAILABLE',
                emergencyContact: volunteer.emergencyContact || '',
                yearsExperience: volunteer.yearsExperience || '',
                provinceId: volunteer.provinceId || '',
                districtId: volunteer.districtId || '',
                sectorId: volunteer.sectorId || '',
                cellId: volunteer.cellId || '',
                villageId: volunteer.villageId || '',
            }));

            // Optionally load dependent lists if we have IDs
            (async () => {
                try {
                    if (volunteer.provinceId) {
                        const d = await locationService.getDistrictsByProvince(volunteer.provinceId);
                        setDistricts(d);
                    }
                    if (volunteer.districtId) {
                        const s = await locationService.getSectorsByDistrict(volunteer.districtId);
                        setSectors(s);
                    }
                    if (volunteer.sectorId) {
                        const c = await locationService.getCellsBySector(volunteer.sectorId);
                        setCells(c);
                    }
                    if (volunteer.cellId) {
                        const v = await locationService.getVillagesByCell(volunteer.cellId);
                        setVillages(v);
                    }
                } catch {
                    // ignore loading errors in modal
                }
            })();
        } else {
            setFormData({
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                skills: '',
                availability: 'AVAILABLE',
                emergencyContact: '',
                yearsExperience: '',
                provinceId: '',
                districtId: '',
                sectorId: '',
                cellId: '',
                villageId: '',
            });
            setDistricts([]);
            setSectors([]);
            setCells([]);
            setVillages([]);
        }
    }, [volunteer]);

    const handleChange = async (e) => {
        const { name, value, type } = e.target;
        const parsed = type === 'number' ? parseInt(value) || 0 : value;

        if (name === 'provinceId') {
            setFormData(prev => ({
                ...prev,
                provinceId: parsed,
                districtId: '',
                sectorId: '',
                cellId: '',
                villageId: '',
            }));
            if (parsed) {
                const list = await locationService.getDistrictsByProvince(parsed);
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
                districtId: parsed,
                sectorId: '',
                cellId: '',
                villageId: '',
            }));
            if (parsed) {
                const list = await locationService.getSectorsByDistrict(parsed);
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
                sectorId: parsed,
                cellId: '',
                villageId: '',
            }));
            if (parsed) {
                const list = await locationService.getCellsBySector(parsed);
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
                cellId: parsed,
                villageId: '',
            }));
            if (parsed) {
                const list = await locationService.getVillagesByCell(parsed);
                setVillages(list);
            } else {
                setVillages([]);
            }
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: parsed,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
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
            <div className="modal-content volunteer-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} aria-label="Close" disabled={isLoading}>
                    <FiX />
                </button>

                <h2>{volunteer ? 'Edit Volunteer' : 'Create Volunteer'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <Input
                            label="First Name"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            placeholder="Enter first name"
                            required
                        />

                        <Input
                            label="Last Name"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            placeholder="Enter last name"
                            required
                        />
                    </div>

                    <div className="form-row">
                        <Input
                            label="Email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="volunteer@example.com"
                            required
                        />

                        <Input
                            label="Phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+250 123 456 789"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Skills</label>
                        <textarea
                            name="skills"
                            value={formData.skills}
                            onChange={handleChange}
                            placeholder="Enter skills and qualifications"
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <Input
                            label="Emergency Contact"
                            name="emergencyContact"
                            value={formData.emergencyContact}
                            onChange={handleChange}
                            placeholder="Contact Name & Number"
                        />

                        <Input
                            label="Years of Experience"
                            name="yearsExperience"
                            type="number"
                            value={formData.yearsExperience}
                            onChange={handleChange}
                            placeholder="0"
                            min="0"
                        />
                    </div>

                    {/* Location hierarchy for volunteer */}
                    <div className="form-group">
                        <label>Location (Province → District → Sector → Cell → Village)</label>
                        <div className="location-row">
                            <select
                                name="provinceId"
                                value={formData.provinceId}
                                onChange={handleChange}
                            >
                                <option value="">Select Province</option>
                                {provinces.map((p) => (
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
                                {districts.map((d) => (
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
                                {sectors.map((s) => (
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
                                {cells.map((c) => (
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
                                {villages.map((v) => (
                                    <option key={v.id} value={v.id}>{v.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Availability Status *</label>
                        <select name="availability" value={formData.availability} onChange={handleChange} required>
                            <option value="AVAILABLE">Available</option>
                            <option value="BUSY">Busy</option>
                            <option value="UNAVAILABLE">Unavailable</option>
                        </select>
                    </div>

                    <div className="form-actions">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" loading={isLoading}>
                            {volunteer ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default VolunteerModal;

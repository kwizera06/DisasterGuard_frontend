import { useEffect, useState } from 'react';
import { FiMapPin, FiPlus } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import locationService from '../services/locationService';
import './Locations.css';

function Locations() {
    const { hasRole } = useAuth();
    const [selectedLevel, setSelectedLevel] = useState('province');
    const [formName, setFormName] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [loading, setLoading] = useState(false);

    // parent selections for hierarchy
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [cells, setCells] = useState([]);

    const [provinceId, setProvinceId] = useState('');
    const [districtId, setDistrictId] = useState('');
    const [sectorId, setSectorId] = useState('');
    const [cellId, setCellId] = useState('');

    // load top-level provinces initially (for all lower levels as parents)
    useEffect(() => {
        const loadProvinces = async () => {
            try {
                const list = await locationService.getProvinces();
                setProvinces(list);
            } catch {
                setProvinces([]);
            }
        };
        loadProvinces();
    }, []);

    const handleProvinceChange = async (value) => {
        setProvinceId(value);
        setDistrictId('');
        setSectorId('');
        setCellId('');
        setDistricts([]);
        setSectors([]);
        setCells([]);

        if (value) {
            const list = await locationService.getDistrictsByProvince(value);
            setDistricts(list);
        }
    };

    const handleDistrictChange = async (value) => {
        setDistrictId(value);
        setSectorId('');
        setCellId('');
        setSectors([]);
        setCells([]);

        if (value) {
            const list = await locationService.getSectorsByDistrict(value);
            setSectors(list);
        }
    };

    const handleSectorChange = async (value) => {
        setSectorId(value);
        setCellId('');
        setCells([]);

        if (value) {
            const list = await locationService.getCellsBySector(value);
            setCells(list);
        }
    };

    const handleCellChange = (value) => {
        setCellId(value);
    };

    const resetForm = () => {
        setFormName('');
        setFormDescription('');
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!formName.trim()) return;
        setLoading(true);

        try {
            let response;
            if (selectedLevel === 'province') {
                response = await locationService.createProvince({
                    name: formName,
                    description: formDescription,
                });
            } else if (selectedLevel === 'district') {
                if (!provinceId) {
                    alert('Please select a province first.');
                    setLoading(false);
                    return;
                }
                response = await locationService.createDistrict(provinceId, {
                    name: formName,
                    description: formDescription,
                });
            } else if (selectedLevel === 'sector') {
                if (!districtId) {
                    alert('Please select a district first.');
                    setLoading(false);
                    return;
                }
                response = await locationService.createSector(districtId, {
                    name: formName,
                    description: formDescription,
                });
            } else if (selectedLevel === 'cell') {
                if (!sectorId) {
                    alert('Please select a sector first.');
                    setLoading(false);
                    return;
                }
                response = await locationService.createCell(sectorId, {
                    name: formName,
                    description: formDescription,
                });
            } else if (selectedLevel === 'village') {
                if (!cellId) {
                    alert('Please select a cell first.');
                    setLoading(false);
                    return;
                }
                response = await locationService.createVillage(cellId, {
                    name: formName,
                    description: formDescription,
                });
            }

            // ApiResponse for create* except province which returns entity directly
            if (response && response.success === false) {
                alert(response.message || 'Failed to save location');
            } else {
                alert('Location created successfully');
                resetForm();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save location');
        } finally {
            setLoading(false);
        }
    };

    const canManage = hasRole('ROLE_ADMIN') || hasRole('ROLE_COORDINATOR');

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1><FiMapPin style={{ display: 'inline', marginRight: '0.5rem' }} />Location Hierarchy</h1>
                    <p className="page-subtitle">Manage Rwanda's administrative structure (Admin Only)</p>
                </div>
                {canManage && (
                    <Button variant="primary" icon={<FiPlus />} onClick={() => { }}>
                        Add {selectedLevel}
                    </Button>
                )}
            </div>

            <div className="location-tabs">
                <button
                    className={selectedLevel === 'province' ? 'tab active' : 'tab'}
                    onClick={() => setSelectedLevel('province')}
                >
                    Provinces
                </button>
                <button
                    className={selectedLevel === 'district' ? 'tab active' : 'tab'}
                    onClick={() => setSelectedLevel('district')}
                >
                    Districts
                </button>
                <button
                    className={selectedLevel === 'sector' ? 'tab active' : 'tab'}
                    onClick={() => setSelectedLevel('sector')}
                >
                    Sectors
                </button>
                <button
                    className={selectedLevel === 'cell' ? 'tab active' : 'tab'}
                    onClick={() => setSelectedLevel('cell')}
                >
                    Cells
                </button>
                <button
                    className={selectedLevel === 'village' ? 'tab active' : 'tab'}
                    onClick={() => setSelectedLevel('village')}
                >
                    Villages
                </button>
            </div>

            {canManage && (
                <form onSubmit={handleCreate} className="location-card" style={{ marginTop: '1rem', maxWidth: 600 }}>
                    <h3>Add new {selectedLevel}</h3>

                    {/* Parent selectors based on chosen level */}
                    {selectedLevel !== 'province' && (
                        <div className="location-meta" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                            {(selectedLevel === 'district' || selectedLevel === 'sector' || selectedLevel === 'cell' || selectedLevel === 'village') && (
                                <select
                                    value={provinceId}
                                    onChange={(e) => handleProvinceChange(e.target.value)}
                                >
                                    <option value="">Select Province</option>
                                    {provinces.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            )}
                            {(selectedLevel === 'sector' || selectedLevel === 'cell' || selectedLevel === 'village') && (
                                <select
                                    value={districtId}
                                    onChange={(e) => handleDistrictChange(e.target.value)}
                                    disabled={!provinceId}
                                >
                                    <option value="">Select District</option>
                                    {districts.map((d) => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            )}
                            {(selectedLevel === 'cell' || selectedLevel === 'village') && (
                                <select
                                    value={sectorId}
                                    onChange={(e) => handleSectorChange(e.target.value)}
                                    disabled={!districtId}
                                >
                                    <option value="">Select Sector</option>
                                    {sectors.map((s) => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            )}
                            {selectedLevel === 'village' && (
                                <select
                                    value={cellId}
                                    onChange={(e) => handleCellChange(e.target.value)}
                                    disabled={!sectorId}
                                >
                                    <option value="">Select Cell</option>
                                    {cells.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <input
                            type="text"
                            placeholder={`Enter ${selectedLevel} name`}
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            required
                        />
                        <textarea
                            placeholder="Description (optional)"
                            value={formDescription}
                            onChange={(e) => setFormDescription(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <div style={{ marginTop: '1rem' }}>
                        <Button type="submit" variant="primary" loading={loading}>
                            Save {selectedLevel}
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default Locations;

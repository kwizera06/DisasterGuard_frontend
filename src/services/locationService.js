import api from './api';

const locationService = {
    getProvinces: async () => {
        const response = await api.get('/provinces?page=0&size=100');
        return response.data.content || [];
    },

    getDistrictsByProvince: async (provinceId) => {
        const response = await api.get(`/districts?page=0&size=100&provinceId=${provinceId}`);
        return response.data.content || [];
    },

    getSectorsByDistrict: async (districtId) => {
        const response = await api.get(`/sectors?page=0&size=100&districtId=${districtId}`);
        return response.data.content || [];
    },

    getCellsBySector: async (sectorId) => {
        const response = await api.get(`/cells?page=0&size=100&sectorId=${sectorId}`);
        return response.data.content || [];
    },

    getVillagesByCell: async (cellId) => {
        const response = await api.get(`/villages?page=0&size=100&cellId=${cellId}`);
        return response.data.content || [];
    },

    // Create operations
    createProvince: async (data) => {
        const response = await api.post('/provinces', data);
        return response.data;
    },

    createDistrict: async (provinceId, data) => {
        const response = await api.post(`/districts?provinceId=${provinceId}`, data);
        return response.data;
    },

    createSector: async (districtId, data) => {
        const response = await api.post(`/sectors?districtId=${districtId}`, data);
        return response.data;
    },

    createCell: async (sectorId, data) => {
        const response = await api.post(`/cells?sectorId=${sectorId}`, data);
        return response.data;
    },

    createVillage: async (cellId, data) => {
        const response = await api.post(`/villages?cellId=${cellId}`, data);
        return response.data;
    },
};

export default locationService;



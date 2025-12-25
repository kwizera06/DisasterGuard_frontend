import api from './api';

const incidentService = {
    // Get all incidents with pagination and filters
    getAll: async (params = {}) => {
        const { page = 0, size = 10, status, type, severity } = params;
        const queryParams = new URLSearchParams({
            page,
            size,
            ...(status && { status }),
            ...(type && { type }),
            ...(severity && { severity }),
        });

        const response = await api.get(`/incidents?${queryParams}`);
        return response.data;
    },

    // Get single incident
    getById: async (id) => {
        const response = await api.get(`/incidents/${id}`);
        return response.data;
    },

    // Create incident
    create: async (incidentData) => {
        const response = await api.post('/incidents', incidentData);
        return response.data;
    },

    // Update incident
    update: async (id, incidentData) => {
        const response = await api.put(`/incidents/${id}`, incidentData);
        return response.data;
    },

    // Delete incident
    delete: async (id) => {
        const response = await api.delete(`/incidents/${id}`);
        return response.data;
    },

    // Search incidents
    search: async (keyword, params = {}) => {
        const { page = 0, size = 10 } = params;
        // Backend expects 'query' param and returns PagedResponse<IncidentDTO>
        const response = await api.get(`/incidents/search?query=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
        return response.data;
    },
};

export default incidentService;

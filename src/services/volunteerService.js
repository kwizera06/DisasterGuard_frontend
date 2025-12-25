import api from './api';

const volunteerService = {
    getAll: async (params = {}) => {
        const { page = 0, size = 10, availability, verified } = params;
        const queryParams = new URLSearchParams({
            page,
            size,
            ...(availability && { availability }),
            ...(verified !== undefined && { verified }),
        });

        const response = await api.get(`/volunteers?${queryParams}`);
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/volunteers/${id}`);
        return response.data;
    },

    create: async (volunteerData) => {
        const response = await api.post('/volunteers', volunteerData);
        return response.data;
    },

    update: async (id, volunteerData) => {
        const response = await api.put(`/volunteers/${id}`, volunteerData);
        return response.data;
    },

    verify: async (id) => {
        const response = await api.post(`/volunteers/${id}/verify`);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/volunteers/${id}`);
        return response.data;
    },

    search: async (keyword, params = {}) => {
        const { page = 0, size = 10 } = params;
        // Backend returns PagedResponse<VolunteerDTO> directly (not wrapped)
        const response = await api.get(`/volunteers/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
        return response.data;
    },
};

export default volunteerService;

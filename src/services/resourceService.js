import api from './api';

const resourceService = {
    getAll: async (params = {}) => {
        const { page = 0, size = 10, type, status } = params;
        const queryParams = new URLSearchParams({
            page,
            size,
            ...(type && { type }),
            ...(status && { status }),
        });

        const response = await api.get(`/resources?${queryParams}`);
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/resources/${id}`);
        return response.data;
    },

    create: async (resourceData) => {
        const response = await api.post('/resources', resourceData);
        return response.data;
    },

    update: async (id, resourceData) => {
        const response = await api.put(`/resources/${id}`, resourceData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/resources/${id}`);
        return response.data;
    },

    search: async (keyword, params = {}) => {
        const { page = 0, size = 10 } = params;
        // Backend expects 'query' param and returns PagedResponse<Resource>
        const response = await api.get(`/resources/search?query=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
        return response.data;
    },
};

export default resourceService;

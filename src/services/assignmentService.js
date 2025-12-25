import api from './api';

const assignmentService = {
    getAll: async (params = {}) => {
        const { page = 0, size = 10, status } = params;
        const queryParams = new URLSearchParams({
            page,
            size,
            ...(status && { status }),
        });

        const response = await api.get(`/assignments?${queryParams}`);
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/assignments/${id}`);
        return response.data;
    },

    create: async (assignmentData) => {
        const response = await api.post('/assignments', assignmentData);
        return response.data;
    },

    update: async (id, assignmentData) => {
        const response = await api.put(`/assignments/${id}`, assignmentData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/assignments/${id}`);
        return response.data;
    },
};

export default assignmentService;

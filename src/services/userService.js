import api from './api';

const userService = {
    getAll: async (params = {}) => {
        const { page = 0, size = 10, sortBy = 'firstName' } = params;
        const queryParams = new URLSearchParams({
            page,
            size,
            sortBy
        });
        const response = await api.get(`/users?${queryParams}`);
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    getCurrentUser: async () => {
        const response = await api.get('/users/me');
        return response.data;
    },

    search: async (query, params = {}) => {
        const { page = 0, size = 10 } = params;
        const response = await api.get(`/users/search?query=${query}&page=${page}&size=${size}`);
        return response.data;
    },

    update: async (id, userData) => {
        const response = await api.put(`/users/${id}`, userData);
        return response.data;
    },

    updateProfile: async (userData) => {
        const response = await api.put('/users/me', userData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    }
};

export default userService;

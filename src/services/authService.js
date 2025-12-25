import api from './api';

const authService = {
    // Register new user
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    // Verify 2FA code after registration
    verifyRegistration: async (email, code) => {
        const response = await api.post('/auth/verify-2fa', { email, code });
        if (response.data.success && response.data.data) {
            // Store token
            localStorage.setItem('token', response.data.data.token);

            // Construct user object from JwtResponse
            const user = {
                id: response.data.data.id,
                email: response.data.data.email,
                firstName: response.data.data.firstName,
                lastName: response.data.data.lastName,
                roles: response.data.data.roles.map(roleName => ({ name: roleName }))
            };
            localStorage.setItem('user', JSON.stringify(user));
        }
        return response.data;
    },

    // Login user
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },

    // Verify 2FA code after login
    verifyLogin: async (email, code) => {
        const response = await api.post('/auth/verify-login', { email, code });
        if (response.data.success && response.data.data) {
            // Store token
            localStorage.setItem('token', response.data.data.token);

            // Construct user object from JwtResponse
            const user = {
                id: response.data.data.id,
                email: response.data.data.email,
                firstName: response.data.data.firstName,
                lastName: response.data.data.lastName,
                roles: response.data.data.roles.map(roleName => ({ name: roleName }))
            };
            localStorage.setItem('user', JSON.stringify(user));
        }
        return response.data;
    },

    // Forgot password - send reset link
    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },

    // Reset password with token
    resetPassword: async (token, newPassword) => {
        const response = await api.post('/auth/reset-password', { token, newPassword });
        return response.data;
    },

    // Logout user
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    },

    // Get current user from localStorage
    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        if (!userStr || userStr === 'undefined' || userStr === 'null') {
            return null;
        }
        try {
            return JSON.parse(userStr);
        } catch (error) {
            console.error('Error parsing user data from localStorage:', error);
            localStorage.removeItem('user'); // Clean up invalid data
            return null;
        }
    },

    // Check if user is authenticated
    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },

    // Get user role
    getUserRole: () => {
        const user = authService.getCurrentUser();
        return user?.roles?.[0]?.name || null;
    },
};

export default authService;

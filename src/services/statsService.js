import api from './api';

const statsService = {
    // Fetch dashboard statistics by querying each endpoint
    getDashboardStats: async () => {
        try {
            // Fetch counts from each endpoint (page 0, size 1 to minimize data transfer)
            const [incidentsRes, resourcesRes, volunteersRes, assignmentsRes] = await Promise.allSettled([
                api.get('/incidents?page=0&size=1'),
                api.get('/resources?page=0&size=1'),
                api.get('/volunteers?page=0&size=1'),
                api.get('/assignments?page=0&size=1')
            ]);

            return {
                totalIncidents: incidentsRes.status === 'fulfilled' ? incidentsRes.value.data.totalElements || 0 : 0,
                activeResources: resourcesRes.status === 'fulfilled' ? resourcesRes.value.data.totalElements || 0 : 0,
                totalVolunteers: volunteersRes.status === 'fulfilled' ? volunteersRes.value.data.totalElements || 0 : 0,
                pendingAssignments: assignmentsRes.status === 'fulfilled' ? assignmentsRes.value.data.totalElements || 0 : 0,
            };
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            // Return zeros on error
            return {
                totalIncidents: 0,
                activeResources: 0,
                totalVolunteers: 0,
                pendingAssignments: 0,
            };
        }
    },
};

export default statsService;

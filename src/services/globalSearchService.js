import incidentService from './incidentService';
import resourceService from './resourceService';
import userService from './userService';
import volunteerService from './volunteerService';

// Simple client-side orchestrator that fans out a query to multiple services
const globalSearchService = {
    search: async (query) => {
        const [incidents, resources, users, volunteers] = await Promise.allSettled([
            incidentService.search(query, { page: 0, size: 5 }),
            resourceService.search(query, { page: 0, size: 5 }),
            userService.search(query, { page: 0, size: 5 }),
            volunteerService.search(query, { page: 0, size: 5 }),
        ]);

        const extractPaged = (result) =>
            result.status === 'fulfilled' ? (result.value.content || []) : [];

        const extractUserPaged = (result) =>
            result.status === 'fulfilled' ? (result.value.content || result.value.data?.content || []) : [];

        return {
            incidents: extractPaged(incidents),
            resources: extractPaged(resources),
            users: extractUserPaged(users),
            volunteers: extractPaged(volunteers),
        };
    },
};

export default globalSearchService;



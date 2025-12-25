import { useState, useEffect } from 'react';
import { FiAlertCircle, FiPackage, FiUsers, FiClipboard } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import statsService from '../services/statsService';
import './Dashboard.css';

function Dashboard() {
    const { user, hasRole } = useAuth();
    const [stats, setStats] = useState({
        totalIncidents: 0,
        activeResources: 0,
        totalVolunteers: 0,
        pendingAssignments: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            const data = await statsService.getDashboardStats();
            setStats(data);
            setLoading(false);
        };
        fetchStats();
    }, []);

    const dashboardCards = [
        {
            title: 'Total Incidents',
            value: stats.totalIncidents,
            icon: <FiAlertCircle />,
            color: '#DC2626',
            roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER']
        },
        {
            title: 'Active Resources',
            value: stats.activeResources,
            icon: <FiPackage />,
            color: '#0369A1',
            roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR']
        },
        {
            title: 'Volunteers',
            value: stats.totalVolunteers,
            icon: <FiUsers />,
            color: '#10B981',
            roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR']
        },
        {
            title: 'Pending Assignments',
            value: stats.pendingAssignments,
            icon: <FiClipboard />,
            color: '#F59E0B',
            roles: ['ROLE_ADMIN', 'ROLE_COORDINATOR', 'ROLE_VOLUNTEER']
        },
    ];

    const visibleCards = dashboardCards.filter(card =>
        card.roles.some(role => hasRole(role))
    );

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <div>
                    <h1>Welcome back, {user?.firstName}!</h1>
                    <p className="page-subtitle">
                        {hasRole('ROLE_ADMIN') && 'Manage the entire disaster response system'}
                        {hasRole('ROLE_COORDINATOR') && 'Coordinate disaster response operations'}
                        {hasRole('ROLE_VOLUNTEER') && 'View your assignments and available incidents'}
                        {hasRole('ROLE_VICTIM') && 'Track your reported incidents and assistance'}
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                {visibleCards.map((card, index) => (
                    <div key={index} className="stat-card" style={{ '--card-color': card.color }}>
                        <div className="stat-icon" style={{ background: card.color }}>
                            {card.icon}
                        </div>
                        <div className="stat-content">
                            <h3 className="stat-value">{card.value}</h3>
                            <p className="stat-title">{card.title}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions based on Role */}
            <div className="dashboard-section">
                <h2>Quick Actions</h2>
                <div className="quick-actions">
                    {hasRole('ROLE_VICTIM') && (
                        <button className="action-card" onClick={() => window.location.href = '/incidents/new'}>
                            <FiAlertCircle />
                            <span>Report Incident</span>
                        </button>
                    )}
                    {(hasRole('ROLE_ADMIN') || hasRole('ROLE_COORDINATOR')) && (
                        <>
                            <button className="action-card" onClick={() => window.location.href = '/resources/new'}>
                                <FiPackage />
                                <span>Add Resource</span>
                            </button>
                            <button className="action-card" onClick={() => window.location.href = '/assignments/new'}>
                                <FiClipboard />
                                <span>Create Assignment</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;

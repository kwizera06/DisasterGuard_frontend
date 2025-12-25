import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import DashboardLayout from '../layouts/DashboardLayout';
import Dashboard from '../pages/Dashboard';
import Incidents from '../pages/Incidents';
import Resources from '../pages/Resources';
import Volunteers from '../pages/Volunteers';
import Assignments from '../pages/Assignments';
import Users from '../pages/Users';
import Locations from '../pages/Locations';
import Profile from '../pages/Profile';
import ProtectedRoute from '../components/common/ProtectedRoute';

function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Routes */}
            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <DashboardLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="incidents" element={<Incidents />} />
                <Route path="resources" element={<Resources />} />
                <Route path="volunteers" element={
                    <ProtectedRoute requiredRole="ROLE_COORDINATOR">
                        <Volunteers />
                    </ProtectedRoute>
                } />
                <Route path="assignments" element={<Assignments />} />
                <Route path="users" element={
                    <ProtectedRoute requiredRole="ROLE_COORDINATOR">
                        <Users />
                    </ProtectedRoute>
                } />
                <Route path="locations" element={
                    <ProtectedRoute requiredRoles={['ROLE_ADMIN', 'ROLE_COORDINATOR']}>
                        <Locations />
                    </ProtectedRoute>
                } />
                <Route path="profile" element={<Profile />} />
            </Route>
        </Routes>
    );
}

export default AppRoutes;

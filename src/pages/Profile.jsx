import { useState } from 'react';
import { FiUser, FiMail, FiPhone, FiMapPin, FiLock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import './Profile.css';

function Profile() {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // TODO: Update profile API call
        setIsEditing(false);
        console.log('Profile updated:', formData);
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        // TODO: Change password API call
        setShowPasswordForm(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        console.log('Password changed');
    };

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1><FiUser style={{ display: 'inline', marginRight: '0.5rem' }} />My Profile</h1>
                    <p className="page-subtitle">Manage your account information</p>
                </div>
            </div>

            <div className="profile-container">
                {/* Profile Information */}
                <div className="profile-card">
                    <div className="profile-card-header">
                        <h2>Personal Information</h2>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsEditing(!isEditing)}
                        >
                            {isEditing ? 'Cancel' : 'Edit'}
                        </Button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="profile-form-grid">
                            <Input
                                label="First Name"
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                icon={<FiUser />}
                                disabled={!isEditing}
                            />

                            <Input
                                label="Last Name"
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                icon={<FiUser />}
                                disabled={!isEditing}
                            />

                            <Input
                                label="Email Address"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                icon={<FiMail />}
                                disabled={!isEditing}
                            />

                            <Input
                                label="Phone Number"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                icon={<FiPhone />}
                                disabled={!isEditing}
                            />
                        </div>

                        <div className="profile-info-section">
                            <div className="info-item">
                                <strong>Role:</strong> {user?.roles?.[0]?.name?.replace('ROLE_', '')}
                            </div>
                            <div className="info-item">
                                <strong>Account Status:</strong> {user?.enabled ? 'Active' : 'Inactive'}
                            </div>
                            <div className="info-item">
                                <strong>Verified:</strong> {user?.verified ? 'Yes' : 'No'}
                            </div>
                        </div>

                        {isEditing && (
                            <Button type="submit" variant="primary" className="btn-full">
                                Save Changes
                            </Button>
                        )}
                    </form>
                </div>

                {/* Change Password */}
                <div className="profile-card">
                    <div className="profile-card-header">
                        <h2>Security</h2>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowPasswordForm(!showPasswordForm)}
                        >
                            Change Password
                        </Button>
                    </div>

                    {showPasswordForm && (
                        <form onSubmit={handlePasswordSubmit}>
                            <Input
                                label="Current Password"
                                type="password"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                icon={<FiLock />}
                                required
                            />

                            <Input
                                label="New Password"
                                type="password"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                icon={<FiLock />}
                                required
                            />

                            <Input
                                label="Confirm New Password"
                                type="password"
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                icon={<FiLock />}
                                required
                            />

                            <Button type="submit" variant="primary" className="btn-full">
                                Update Password
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Profile;

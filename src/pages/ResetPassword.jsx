import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiLock, FiAlertCircle, FiCheckCircle, FiShield } from 'react-icons/fi';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import authService from '../services/authService';
import './Login.css';

function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!token) {
            setError('Invalid or missing reset token');
        }
    }, [token]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            const response = await authService.resetPassword(token, formData.newPassword);

            if (response.success) {
                setSuccess(true);
                setTimeout(() => navigate('/login'), 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password. Token may be expired.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-branding">
                    <Link to="/" className="auth-logo">
                        <FiShield className="logo-icon" />
                        <span className="logo-text">DisasterGuard</span>
                    </Link>

                    <div className="auth-hero">
                        <h1>Set New Password</h1>
                        <p>Choose a strong password to keep your account secure.</p>
                    </div>
                </div>

                <div className="auth-form-container">
                    <div className="auth-form-wrapper">
                        <h2>Reset Password</h2>
                        <p className="auth-subtitle">Enter your new password below</p>

                        {success ? (
                            <div className="alert alert-success">
                                <FiCheckCircle />
                                <div>
                                    <strong>Password reset successful!</strong>
                                    <p>Redirecting to login page...</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {error && (
                                    <div className="alert alert-error">
                                        <FiAlertCircle />
                                        <span>{error}</span>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="auth-form">
                                    <Input
                                        label="New Password"
                                        type="password"
                                        name="newPassword"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                        placeholder="At least 6 characters"
                                        icon={<FiLock />}
                                        required
                                    />

                                    <Input
                                        label="Confirm Password"
                                        type="password"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter your password"
                                        icon={<FiLock />}
                                        required
                                    />

                                    <Button
                                        type="submit"
                                        variant="primary"
                                        className="btn-full btn-lg"
                                        loading={isLoading}
                                        disabled={!token}
                                    >
                                        Reset Password
                                    </Button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResetPassword;

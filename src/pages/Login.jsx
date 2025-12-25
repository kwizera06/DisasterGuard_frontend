import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiAlertCircle, FiShield, FiZap, FiUsers } from 'react-icons/fi';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import TwoFactorModal from '../components/common/TwoFactorModal';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import './Login.css';

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [show2FA, setShow2FA] = useState(false);
    const [userEmail, setUserEmail] = useState('');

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
        setIsLoading(true);

        try {
            const response = await authService.login(formData.email, formData.password);

            if (response.success) {
                // Show 2FA modal
                setUserEmail(formData.email);
                setShow2FA(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify2FA = async (code) => {
        setIsLoading(true);
        setError('');

        try {
            const response = await authService.verifyLogin(userEmail, code);

            if (response.success) {
                // Get user from localStorage (saved by authService)
                const currentUser = authService.getCurrentUser();

                // Update AuthContext with user data
                login(currentUser);
                setShow2FA(false);

                // Redirect to dashboard
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Left Side - Branding */}
                <div className="auth-branding">
                    <Link to="/" className="auth-logo">
                        <FiShield className="logo-icon" />
                        <span className="logo-text">DisasterGuard</span>
                    </Link>

                    <div className="auth-hero">
                        <h1>Welcome Back!</h1>
                        <p>
                            Sign in to access your dashboard and continue making a difference
                            in disaster response and community safety.
                        </p>
                    </div>

                    <div className="auth-features">
                        <div className="feature-item">
                            <FiZap className="feature-icon" />
                            <span>Real-time Response</span>
                        </div>
                        <div className="feature-item">
                            <FiLock className="feature-icon" />
                            <span>Secure Platform</span>
                        </div>
                        <div className="feature-item">
                            <FiUsers className="feature-icon" />
                            <span>Community Support</span>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="auth-form-container">
                    <div className="auth-form-wrapper">
                        <h2>Sign In</h2>
                        <p className="auth-subtitle">Enter your credentials to access your account</p>

                        {error && (
                            <div className="alert alert-error">
                                <FiAlertCircle />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="auth-form">
                            <Input
                                label="Email Address"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                icon={<FiMail />}
                                required
                            />

                            <Input
                                label="Password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                icon={<FiLock />}
                                required
                            />

                            <div className="form-options">
                                <Link to="/forgot-password" className="forgot-link">
                                    Forgot password?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                className="btn-full btn-lg"
                                loading={isLoading}
                            >
                                Sign In
                            </Button>
                        </form>

                        <div className="auth-footer">
                            <p>
                                Don't have an account?{' '}
                                <Link to="/register" className="auth-link">Sign up now</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2FA Modal */}
            <TwoFactorModal
                isOpen={show2FA}
                onClose={() => setShow2FA(false)}
                onVerify={handleVerify2FA}
                email={userEmail}
                isLoading={isLoading}
            />
        </div>
    );
}

export default Login;

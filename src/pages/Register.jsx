import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiUser, FiPhone, FiAlertCircle, FiCheckCircle, FiShield } from 'react-icons/fi';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import TwoFactorModal from '../components/common/TwoFactorModal';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import './Register.css';

function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        roleName: 'ROLE_VICTIM', // Default role
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [show2FA, setShow2FA] = useState(false);
    const [userEmail, setUserEmail] = useState('');

    const roles = [
        { value: 'ROLE_VICTIM', label: 'Victim', description: 'Report incidents and get assistance' },
        { value: 'ROLE_VOLUNTEER', label: 'Volunteer', description: 'Help in disaster response' },
        { value: 'ROLE_COORDINATOR', label: 'Coordinator', description: 'Manage operations' },
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const nextStep = () => {
        // Validate current step
        if (step === 1) {
            if (!formData.firstName || !formData.lastName) {
                setError('Please fill in all required fields');
                return;
            }
        }

        if (step === 2) {
            if (!formData.email || !formData.phone) {
                setError('Please fill in all required fields');
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                setError('Please enter a valid email address');
                return;
            }
        }

        if (step === 3) {
            if (!formData.password || !formData.confirmPassword) {
                setError('Please fill in all required fields');
                return;
            }

            if (formData.password.length < 6) {
                setError('Password must be at least 6 characters');
                return;
            }

            if (formData.password !== formData.confirmPassword) {
                setError('Passwords do not match');
                return;
            }
        }

        setError('');
        setStep(step + 1);
    };

    const prevStep = () => {
        setStep(step - 1);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await authService.register({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                roleName: formData.roleName,
            });

            if (response.success) {
                // Show 2FA modal
                setUserEmail(formData.email);
                setShow2FA(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify2FA = async (code) => {
        setIsLoading(true);
        setError('');

        try {
            const response = await authService.verifyRegistration(userEmail, code);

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
            <div className="auth-container register-container">
                {/* Left Side - Branding */}
                <div className="auth-branding">
                    <Link to="/" className="auth-logo">
                        <FiShield className="logo-icon" />
                        <span className="logo-text">DisasterGuard</span>
                    </Link>

                    <div className="auth-hero">
                        <h1>Join Our Community</h1>
                        <p>
                            Create your account and become part of a network dedicated to
                            rapid response and community resilience.
                        </p>
                    </div>

                    {/* Progress Steps */}
                    <div className="progress-steps">
                        <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
                            <div className="step-number">1</div>
                            <div className="step-label">Personal Info</div>
                        </div>
                        <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
                            <div className="step-number">2</div>
                            <div className="step-label">Contact</div>
                        </div>
                        <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
                            <div className="step-number">3</div>
                            <div className="step-label">Security</div>
                        </div>
                        <div className={`progress-step ${step >= 4 ? 'active' : ''}`}>
                            <div className="step-number">4</div>
                            <div className="step-label">Role</div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="auth-form-container">
                    <div className="auth-form-wrapper">
                        <h2>Create Account</h2>
                        <p className="auth-subtitle">Step {step} of 4</p>

                        {error && (
                            <div className="alert alert-error">
                                <FiAlertCircle />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={step === 4 ? handleSubmit : (e) => { e.preventDefault(); nextStep(); }} className="auth-form">
                            {step === 1 && (
                                <>
                                    <Input
                                        label="First Name"
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        placeholder="John"
                                        icon={<FiUser />}
                                        required
                                    />
                                    <Input
                                        label="Last Name"
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        placeholder="Doe"
                                        icon={<FiUser />}
                                        required
                                    />
                                </>
                            )}

                            {step === 2 && (
                                <>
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
                                        label="Phone Number"
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+250 123 456 789"
                                        icon={<FiPhone />}
                                        required
                                    />
                                </>
                            )}

                            {step === 3 && (
                                <>
                                    <Input
                                        label="Password"
                                        type="password"
                                        name="password"
                                        value={formData.password}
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
                                </>
                            )}

                            {step === 4 && (
                                <div className="role-selection">
                                    <label className="input-label">Select Your Role</label>
                                    {roles.map((role) => (
                                        <div
                                            key={role.value}
                                            className={`role-card ${formData.roleName === role.value ? 'selected' : ''}`}
                                            onClick={() => setFormData({ ...formData, roleName: role.value })}
                                        >
                                            <div className="role-header">
                                                <input
                                                    type="radio"
                                                    name="roleName"
                                                    value={role.value}
                                                    checked={formData.roleName === role.value}
                                                    onChange={handleChange}
                                                />
                                                <span className="role-label">{role.label}</span>
                                            </div>
                                            <p className="role-description">{role.description}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="form-actions">
                                {step > 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={prevStep}
                                    >
                                        Previous
                                    </Button>
                                )}

                                <Button
                                    type="submit"
                                    variant="primary"
                                    className="btn-full"
                                    loading={isLoading}
                                >
                                    {step === 4 ? 'Create Account' : 'Next'}
                                </Button>
                            </div>
                        </form>

                        <div className="auth-footer">
                            <p>
                                Already have an account?{' '}
                                <Link to="/login" className="auth-link">Sign in</Link>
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

export default Register;

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiAlertCircle, FiCheckCircle, FiShield } from 'react-icons/fi';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import authService from '../services/authService';
import './Login.css';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await authService.forgotPassword(email);

            if (response.success) {
                setSuccess(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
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
                        <h1>Forgot Password?</h1>
                        <p>No worries! Enter your email and we'll send you a link to reset your password.</p>
                    </div>
                </div>

                <div className="auth-form-container">
                    <div className="auth-form-wrapper">
                        <h2>Reset Password</h2>
                        <p className="auth-subtitle">We'll email you a reset link</p>

                        {success ? (
                            <div className="alert alert-success">
                                <FiCheckCircle />
                                <div>
                                    <strong>Check your email!</strong>
                                    <p>We've sent a password reset link to {email}</p>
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
                                        label="Email Address"
                                        type="email"
                                        name="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        icon={<FiMail />}
                                        required
                                    />

                                    <Button
                                        type="submit"
                                        variant="primary"
                                        className="btn-full btn-lg"
                                        loading={isLoading}
                                    >
                                        Send Reset Link
                                    </Button>
                                </form>
                            </>
                        )}

                        <div className="auth-footer">
                            <p>
                                Remember your password?{' '}
                                <Link to="/login" className="auth-link">Sign in</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;

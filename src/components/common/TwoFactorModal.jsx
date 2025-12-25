import { useState, useEffect, useRef } from 'react';
import { FiX, FiMail } from 'react-icons/fi';
import Button from './Button';
import './TwoFactorModal.css';

function TwoFactorModal({ isOpen, onClose, onVerify, email, isLoading }) {
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const inputRefs = useRef([]);

    useEffect(() => {
        if (isOpen && inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, [isOpen]);

    const handleChange = (index, value) => {
        // Only allow digits
        if (!/^\d*$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Handle backspace
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }

        // Handle paste
        if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            navigator.clipboard.readText().then((text) => {
                const digits = text.replace(/\D/g, '').slice(0, 6);
                const newCode = digits.split('');
                while (newCode.length < 6) newCode.push('');
                setCode(newCode);
                inputRefs.current[Math.min(digits.length, 5)]?.focus();
            });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const fullCode = code.join('');
        if (fullCode.length === 6) {
            onVerify(fullCode);
        }
    };

    const handleResend = () => {
        setCode(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        // TODO: Implement resend logic
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    <FiX />
                </button>

                <div className="modal-header">
                    <div className="modal-icon"><FiMail /></div>
                    <h2>Verify Your Email</h2>
                    <p>We've sent a 6-digit code to <strong>{email}</strong></p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="code-inputs">
                        {code.map((digit, index) => (
                            <input
                                key={index}
                                ref={(el) => (inputRefs.current[index] = el)}
                                type="text"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                className="code-input"
                                disabled={isLoading}
                            />
                        ))}
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        className="btn-full"
                        loading={isLoading}
                        disabled={code.join('').length !== 6}
                    >
                        Verify Code
                    </Button>

                    <div className="resend-section">
                        <p>Didn't receive the code?</p>
                        <button
                            type="button"
                            className="resend-btn"
                            onClick={handleResend}
                            disabled={isLoading}
                        >
                            Resend Code
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default TwoFactorModal;

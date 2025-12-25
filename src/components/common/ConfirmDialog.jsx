import { FiX, FiAlertTriangle } from 'react-icons/fi';
import Button from './Button';
import './ConfirmDialog.css';

function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, isLoading }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal-content confirm-dialog" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onCancel} aria-label="Close" disabled={isLoading}>
                    <FiX />
                </button>

                <div className="confirm-icon">
                    <FiAlertTriangle />
                </div>

                <h2>{title || 'Confirm Action'}</h2>
                <p>{message || 'Are you sure you want to proceed?'}</p>

                <div className="confirm-actions">
                    <Button
                        variant="outline"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="danger"
                        onClick={onConfirm}
                        loading={isLoading}
                    >
                        Delete
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;

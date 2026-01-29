import React, { memo } from 'react';

export const Toast = memo(({ message, type = 'success', onClose }) => {
    React.useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);
    return (
        <div className={`toast toast-${type}`} onClick={onClose}>
            <span>{type === 'success' ? '✓' : '⚠️'}</span>
            {message}
        </div>
    );
});

export const Modal = memo(({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Confirm', confirmKind = 'primary' }) => {
    if (!isOpen) return null;
    return (
        <div className="modal-overlay">
            <div className="modal">
                <h3>{title}</h3>
                <p style={{ margin: '1rem 0 2rem', color: 'var(--gray-600)' }}>{message}</p>
                <div className="form-actions" style={{ justifyContent: 'flex-end', gap: '1rem' }}>
                    <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
                    <button className={`btn btn-${confirmKind}`} onClick={onConfirm}>{confirmText}</button>
                </div>
            </div>
        </div>
    );
});

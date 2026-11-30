import { useEffect } from 'react';

function Toast({ message, onClose }) {
    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message) return null;

    return (
        <div className="toast">
            <span className="toast-icon">✓</span>
            <span>{message}</span>
            <button onClick={onClose} aria-label="Đóng thông báo">
                ×
            </button>
        </div>
    );
}

export default Toast;
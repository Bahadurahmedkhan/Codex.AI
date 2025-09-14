import React, { useState, useEffect } from 'react';
import { Icons } from './ui/Icons.jsx';

const Toast = ({ 
    message, 
    type = 'info', 
    duration = 5000, 
    onClose,
    position = 'top-right'
}) => {
    const [isVisible, setIsVisible] = useState(true);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => {
                handleClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration]);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(() => {
            setIsVisible(false);
            onClose?.();
        }, 300);
    };

    const getTypeStyles = () => {
        switch (type) {
            case 'success':
                return {
                    container: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
                    icon: 'text-green-600 dark:text-green-400',
                    text: 'text-green-800 dark:text-green-200'
                };
            case 'error':
                return {
                    container: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
                    icon: 'text-red-600 dark:text-red-400',
                    text: 'text-red-800 dark:text-red-200'
                };
            case 'warning':
                return {
                    container: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
                    icon: 'text-yellow-600 dark:text-yellow-400',
                    text: 'text-yellow-800 dark:text-yellow-200'
                };
            default:
                return {
                    container: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
                    icon: 'text-blue-600 dark:text-blue-400',
                    text: 'text-blue-800 dark:text-blue-200'
                };
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <Icons.checkCircle className="w-5 h-5" />;
            case 'error':
                return <Icons.xCircle className="w-5 h-5" />;
            case 'warning':
                return <Icons.alertTriangle className="w-5 h-5" />;
            default:
                return <Icons.info className="w-5 h-5" />;
        }
    };

    const getPositionClasses = () => {
        switch (position) {
            case 'top-left':
                return 'top-4 left-4';
            case 'top-center':
                return 'top-4 left-1/2 transform -translate-x-1/2';
            case 'bottom-left':
                return 'bottom-4 left-4';
            case 'bottom-center':
                return 'bottom-4 left-1/2 transform -translate-x-1/2';
            case 'bottom-right':
                return 'bottom-4 right-4';
            default:
                return 'top-4 right-4';
        }
    };

    if (!isVisible) return null;

    const styles = getTypeStyles();

    return (
        <div className={`fixed z-50 ${getPositionClasses()} transition-all duration-300 ${
            isExiting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}>
            <div className={`max-w-sm w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg border p-4 ${styles.container}`}>
                <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 ${styles.icon}`}>
                        {getIcon()}
                    </div>
                    <div className="flex-grow min-w-0">
                        <p className={`text-sm font-medium ${styles.text}`}>
                            {message}
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        className={`flex-shrink-0 p-1 rounded hover:bg-white/20 dark:hover:bg-black/20 transition-colors ${styles.icon}`}
                    >
                        <Icons.x className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

// Toast Container Component
export const ToastContainer = ({ toasts, onRemove }) => {
    return (
        <div className="fixed z-50 top-4 right-4 space-y-2">
            {toasts.map((toast) => (
                <Toast
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    duration={toast.duration}
                    onClose={() => onRemove(toast.id)}
                />
            ))}
        </div>
    );
};

// Hook for managing toasts
export const useToast = () => {
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = 'info', duration = 5000) => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type, duration }]);
        return id;
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    const success = (message, duration) => addToast(message, 'success', duration);
    const error = (message, duration) => addToast(message, 'error', duration);
    const warning = (message, duration) => addToast(message, 'warning', duration);
    const info = (message, duration) => addToast(message, 'info', duration);

    return {
        toasts,
        addToast,
        removeToast,
        success,
        error,
        warning,
        info
    };
};

export default Toast;

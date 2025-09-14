import React from 'react';
import { Icons } from './ui/Icons.jsx';

const ErrorMessage = ({ 
    error, 
    onRetry, 
    onDismiss, 
    variant = 'default',
    className = '',
    showDetails = false 
}) => {
    const getErrorIcon = () => {
        switch (variant) {
            case 'network':
                return <Icons.wifi className="w-5 h-5" />;
            case 'validation':
                return <Icons.alertCircle className="w-5 h-5" />;
            case 'server':
                return <Icons.server className="w-5 h-5" />;
            case 'timeout':
                return <Icons.clock className="w-5 h-5" />;
            default:
                return <Icons.alertTriangle className="w-5 h-5" />;
        }
    };

    const getErrorColor = () => {
        switch (variant) {
            case 'network':
                return 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20';
            case 'validation':
                return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20';
            case 'server':
                return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20';
            case 'timeout':
                return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20';
            default:
                return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20';
        }
    };

    const getTextColor = () => {
        switch (variant) {
            case 'network':
                return 'text-orange-600 dark:text-orange-400';
            case 'validation':
                return 'text-yellow-600 dark:text-yellow-400';
            case 'server':
                return 'text-red-600 dark:text-red-400';
            case 'timeout':
                return 'text-blue-600 dark:text-blue-400';
            default:
                return 'text-red-600 dark:text-red-400';
        }
    };

    const getIconColor = () => {
        switch (variant) {
            case 'network':
                return 'text-orange-600 dark:text-orange-400';
            case 'validation':
                return 'text-yellow-600 dark:text-yellow-400';
            case 'server':
                return 'text-red-600 dark:text-red-400';
            case 'timeout':
                return 'text-blue-600 dark:text-blue-400';
            default:
                return 'text-red-600 dark:text-red-400';
        }
    };

    if (!error) return null;

    return (
        <div className={`p-4 rounded-lg border ${getErrorColor()} ${className}`}>
            <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 ${getIconColor()}`}>
                    {getErrorIcon()}
                </div>
                <div className="flex-grow min-w-0">
                    <h3 className={`text-sm font-medium ${getTextColor()} mb-1`}>
                        {getErrorTitle()}
                    </h3>
                    <p className={`text-sm ${getTextColor()}`}>
                        {typeof error === 'string' ? error : error.message || 'An unexpected error occurred'}
                    </p>
                    {showDetails && error.details && (
                        <details className="mt-2">
                            <summary className={`text-xs ${getTextColor()} cursor-pointer hover:underline`}>
                                Show Details
                            </summary>
                            <pre className={`mt-1 text-xs ${getTextColor()} bg-white/50 dark:bg-black/20 p-2 rounded overflow-auto`}>
                                {JSON.stringify(error.details, null, 2)}
                            </pre>
                        </details>
                    )}
                </div>
                <div className="flex-shrink-0 flex gap-1">
                    {onRetry && (
                        <button
                            onClick={onRetry}
                            className={`p-1 rounded hover:bg-white/20 dark:hover:bg-black/20 transition-colors ${getTextColor()}`}
                            title="Retry"
                        >
                            <Icons.refreshCw className="w-4 h-4" />
                        </button>
                    )}
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className={`p-1 rounded hover:bg-white/20 dark:hover:bg-black/20 transition-colors ${getTextColor()}`}
                            title="Dismiss"
                        >
                            <Icons.x className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const getErrorTitle = (variant) => {
    switch (variant) {
        case 'network':
            return 'Connection Error';
        case 'validation':
            return 'Validation Error';
        case 'server':
            return 'Server Error';
        case 'timeout':
            return 'Request Timeout';
        default:
            return 'Error';
    }
};

export default ErrorMessage;

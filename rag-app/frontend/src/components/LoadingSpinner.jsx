import React from 'react';

const LoadingSpinner = ({ 
    size = 'default', 
    text = '', 
    className = '',
    variant = 'default' 
}) => {
    const getSizeClasses = () => {
        switch (size) {
            case 'sm':
                return 'w-4 h-4';
            case 'lg':
                return 'w-8 h-8';
            case 'xl':
                return 'w-12 h-12';
            default:
                return 'w-6 h-6';
        }
    };

    const getVariantClasses = () => {
        switch (variant) {
            case 'primary':
                return 'text-primary';
            case 'secondary':
                return 'text-secondary-foreground';
            case 'muted':
                return 'text-muted-foreground';
            default:
                return 'text-foreground';
        }
    };

    return (
        <div className={`flex items-center justify-center gap-2 ${className}`}>
            <div className={`animate-spin rounded-full border-2 border-current border-t-transparent ${getSizeClasses()} ${getVariantClasses()}`} />
            {text && (
                <span className={`text-sm ${getVariantClasses()}`}>
                    {text}
                </span>
            )}
        </div>
    );
};

export default LoadingSpinner;

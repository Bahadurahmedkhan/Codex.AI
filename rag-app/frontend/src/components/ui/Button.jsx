import React from 'react';

/**
 * A reusable Button component with variants for different styles.
 * It uses Tailwind CSS for styling and handles different states like disabled.
 * This approach promotes UI consistency across the application.
 */
const Button = ({ children, onClick, disabled, className, variant = 'primary', size = 'default' }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";

  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground",
  };

  const sizes = {
    default: "py-2 px-4",
    lg: "py-3 px-6 text-base",
    icon: "h-10 w-10 p-0",
    iconLg: "h-12 w-12 p-0",
  };

  const finalClasses = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;

  return (
    <button onClick={onClick} disabled={disabled} className={finalClasses}>
      {children}
    </button>
  );
};

export default Button;

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from './GlassCard';

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    className,
    disabled,
    ...props
}) => {
    const variants = {
        primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30 border-transparent",
        secondary: "bg-white/20 hover:bg-white/30 text-gray-800 dark:text-white border-white/20 backdrop-blur-md",
        ghost: "bg-transparent hover:bg-gray-100/10 text-gray-600 dark:text-gray-300 border-transparent",
        danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30 border-transparent"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-6 py-3 text-base",
        lg: "px-8 py-4 text-lg"
    };

    return (
        <button
            disabled={isLoading || disabled}
            className={cn(
                "relative inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 active:scale-95 border",
                variants[variant],
                sizes[size],
                (isLoading || disabled) && "opacity-50 cursor-not-allowed active:scale-100",
                className
            )}
            {...props}
        >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {children}
        </button>
    );
};

export default Button;

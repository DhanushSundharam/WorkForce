import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const GlassCard = ({ children, className, ...props }) => {
    return (
        <div
            className={cn(
                "bg-white/30 dark:bg-black/30 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-xl rounded-3xl p-6",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

export default GlassCard;

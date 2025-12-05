import React, { useState } from 'react';
import useAttendanceStore from '../../store/useAttendanceStore';
import useAuthStore from '../../store/useAuthStore';
import { Bell, Check, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const NotificationBell = ({ variant = 'desktop' }) => {
    const { notifications, markRead, clearNotifications } = useAttendanceStore();
    const { user } = useAuthStore();
    const [isOpen, setIsOpen] = useState(false);

    // Filter: ONLY Admin sees notifications based on user request "icon only show admin"
    const visibleNotifications = notifications.filter(n => {
        // Logic: Admins see 'admin' and 'warning' types. 
        if (user?.role !== 'admin') return false;
        return true;
    });

    const unreadCount = visibleNotifications.filter(n => !n.read).length;

    const handleToggle = () => setIsOpen(!isOpen);

    // Dynamic Position Classes based on variant
    const getDropdownClasses = () => {
        if (variant === 'mobile') {
            // Bottom Sheet style for mobile
            return "fixed bottom-24 left-4 right-4 bg-white dark:bg-[#1e1e1e] rounded-xl shadow-2xl border border-gray-200 dark:border-white/10 z-50 max-h-[60vh] flex flex-col";
        }
        // Desktop Sidebar style (Pop to right, anchored to bell)
        // absolute left-full means "start right after the bell container"
        // top-0 aligns with bell top
        return "absolute left-full top-0 ml-4 w-96 bg-white dark:bg-[#1e1e1e] rounded-xl shadow-2xl border border-gray-200 dark:border-white/10 z-50 max-h-[80vh] flex flex-col";
    };

    return (
        <div className="relative z-50">
            {/* Bell Icon */}
            <button
                onClick={handleToggle}
                className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            >
                <Bell className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-black transform translate-x-1/4 -translate-y-1/4">
                        {unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <>
                    {/* Transparent Overlay to close on click outside */}
                    <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)} />

                    <div className={`${getDropdownClasses()} animate-in fade-in zoom-in-95 duration-200`}>
                        <div className="p-4 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/5 flex-shrink-0">
                            <h3 className="font-semibold text-gray-800 dark:text-white">Admin Alerts</h3>
                            {visibleNotifications.length > 0 && (
                                <button
                                    onClick={clearNotifications}
                                    className="text-xs text-red-500 hover:underline flex items-center gap-1"
                                >
                                    <Trash2 size={12} /> Clear All
                                </button>
                            )}
                        </div>

                        <div className="overflow-y-auto flex-1 p-2">
                            {visibleNotifications.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm flex flex-col items-center">
                                    <Bell className="w-8 h-8 opacity-50 mb-2" />
                                    No alerts right now
                                </div>
                            ) : (
                                visibleNotifications.map((n) => (
                                    <div
                                        key={n.id}
                                        onClick={() => markRead(n.id)}
                                        className={`p-4 border-b border-gray-100 dark:border-white/5 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group rounded-xl mb-1
                                    ${!n.read ? 'bg-indigo-50/30 dark:bg-indigo-500/10' : ''}
                                `}
                                    >
                                        <div className="flex justify-between items-start gap-3">
                                            <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!n.read ? 'bg-indigo-500' : 'bg-transparent'}`} />
                                            <div className="flex-1">
                                                <h4 className={`text-sm font-medium mb-1 ${!n.read ? 'text-indigo-900 dark:text-indigo-200' : 'text-gray-600 dark:text-gray-400'}`}>
                                                    {n.title}
                                                </h4>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                                    {n.message}
                                                </p>
                                                <span className="text-[10px] text-gray-400 mt-2 block">
                                                    {format(new Date(n.time), 'MMM d, h:mm a')}
                                                </span>
                                            </div>
                                            {!n.read && (
                                                <Check size={14} className="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationBell;

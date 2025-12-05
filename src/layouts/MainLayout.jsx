import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, Settings, LogOut, X, Clock, FileText } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import useSettingsStore from '../store/useSettingsStore';
import GlassCard from '../components/ui/GlassCard';
import NotificationBell from '../components/ui/NotificationBell';
import { format } from 'date-fns';

const MainLayout = () => {
    const { user, logout } = useAuthStore();
    const { theme } = useSettingsStore();
    const navigate = useNavigate();

    // Local state for sidebar modal (if we want to use it for other things, but requests are now a page)
    const [selectedRequest, setSelectedRequest] = useState(null);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/calendar', icon: Calendar, label: 'Calendar' },
        ...(user?.role !== 'admin' ? [
            { path: '/requests', icon: FileText, label: 'Requests' }
        ] : []),
        ...(user?.role === 'admin' ? [
            { path: '/admin/employees', icon: Users, label: 'Employees' },
            { path: '/admin/settings', icon: Settings, label: 'Settings' }
        ] : [])
    ];

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
            {/* Dynamic Background */}
            <div className="fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-400/30 blur-[100px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/30 blur-[100px] animate-pulse delay-1000" />
            </div>

            <div className="flex h-screen overflow-hidden">
                {/* Sidebar (Desktop) */}
                <aside className="hidden md:flex w-64 flex-col p-4 relative z-30">
                    <GlassCard className="h-full flex flex-col !p-4">
                        <div className="flex items-center justify-between px-2 mb-8">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold">A</div>
                                <span className="font-bold text-lg">Attendance</span>
                            </div>
                            {user?.role === 'admin' && <NotificationBell variant="desktop" />}
                        </div>

                        <nav className="flex-1 space-y-2">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                    ${isActive
                                            ? 'bg-white/40 dark:bg-white/10 shadow-sm font-medium'
                                            : 'hover:bg-white/20 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}
                  `}
                                >
                                    <item.icon size={20} />
                                    {item.label}
                                </NavLink>
                            ))}
                        </nav>

                        <div className="mt-auto pt-4 border-t border-white/20">
                            <div className="flex items-center gap-3 px-2 mb-4">
                                <img src={user?.avatar} alt="Profile" className="w-10 h-10 rounded-full bg-gray-200" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{user?.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate capitalize">{user?.role}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                                <LogOut size={16} />
                                Sign Out
                            </button>
                        </div>
                    </GlassCard>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-6 relative">
                    <Outlet />
                </main>

                {/* Mobile Bottom Nav */}
                <nav className="md:hidden fixed bottom-0 left-0 right-0 p-4 z-50">
                    <GlassCard className="!p-2 flex justify-around items-center">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `
                  p-3 rounded-xl transition-all
                  ${isActive ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'text-gray-500'}
                `}
                            >
                                <item.icon size={24} />
                            </NavLink>
                        ))}
                        {user?.role === 'admin' && (
                            <div className="p-3">
                                <NotificationBell variant="mobile" />
                            </div>
                        )}
                        <button onClick={handleLogout} className="p-3 text-red-500">
                            <LogOut size={24} />
                        </button>
                    </GlassCard>
                </nav>
            </div>
        </div>
    );
};

export default MainLayout;

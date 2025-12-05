import React, { useEffect, useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import useAttendanceStore from '../store/useAttendanceStore';
import useSettingsStore from '../store/useSettingsStore';
import useLeaveStore from '../store/useLeaveStore';
import { useLocation } from '../hooks/useLocation';
import { calculateDistance } from '../utils/geoUtils';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import AttendanceCalendar from '../components/calendar/AttendanceCalendar';
import LeaveRequestsList from '../components/leaves/LeaveRequestsList';
import ApplyLeaveModal from '../components/leaves/ApplyLeaveModal';
import { MapPin, Calendar as CalendarIcon, AlertTriangle, RefreshCw, PlusCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
    const { user, logout } = useAuthStore();
    const {
        checkIn,
        checkOut,
        getSession,
        getHistory,
        error: attendanceError,
        clearError
    } = useAttendanceStore();

    const getPendingRequests = useLeaveStore((state) => state.getPendingRequests);
    const getRequestsByUser = useLeaveStore((state) => state.getRequestsByUser);
    const { companyLocation, reportSettings, updateReportSettings } = useSettingsStore();
    const { location, locationError, getCurrentLocation, isLoading } = useLocation();

    // Local State
    const [activeTab, setActiveTab] = useState('overview');
    const [leavesCount, setLeavesCount] = useState(0);
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

    // Admin Pending Requests Count
    const pendingRequestsCount = user?.role === 'admin' ? getPendingRequests().length : 0;

    // Derived state from store helpers
    const currentSession = user ? getSession(user.id) : null;
    const isCheckedIn = !!currentSession;
    const attendanceHistory = user ? getHistory(user.id) : {};

    // Initial location fetch
    useEffect(() => {
        getCurrentLocation();
    }, []);

    // Check for Monthly Report
    useEffect(() => {
        if (user?.role === 'admin' && reportSettings?.enabled) {
            const today = new Date();
            const currentMonthKey = format(today, 'yyyy-MM');
            const dayOfMonth = today.getDate();

            // Parse time
            const [targetHour, targetMinute] = (reportSettings.timeOfDay || "09:00").split(':').map(Number);
            const currentHour = today.getHours();
            const currentMinute = today.getMinutes();

            // Logic: 
            // 1. Must be enabled
            // 2. Haven't run this month yet
            // 3. Current Day >= Target Day
            // 4. If Current Day == Target Day, then Current Time >= Target Time
            // 5. If Current Day > Target Day, time doesn't matter (we are late)

            let isDue = false;

            if (reportSettings.lastReportMonth !== currentMonthKey) {
                if (dayOfMonth > reportSettings.dayOfMonth) {
                    isDue = true;
                } else if (dayOfMonth === reportSettings.dayOfMonth) {
                    if (currentHour > targetHour || (currentHour === targetHour && currentMinute >= targetMinute)) {
                        isDue = true;
                    }
                }
            }

            if (isDue) {
                const shouldGenerate = window.confirm(
                    `📊 Monthly Attendance Report is due for ${format(today, 'MMMM yyyy')}.\n\n` +
                    `Scheduled: ${reportSettings.dayOfMonth}th at ${reportSettings.timeOfDay || "09:00"}\n` +
                    `Recipient: ${reportSettings.adminEmail || 'Admin'}\n\n` +
                    `Do you want to generate and download it now?`
                );

                if (shouldGenerate) {
                    import('../utils/reportGenerator').then(({ generateMonthlyExcel }) => {
                        const allEmployees = useAuthStore.getState().getAllUsers().filter(u => u.role !== 'admin');
                        const allHistory = useAttendanceStore.getState().attendanceHistory;

                        generateMonthlyExcel(allEmployees, allHistory);

                        // Update last run
                        updateReportSettings({ lastReportMonth: currentMonthKey });
                        alert(`Report generated! Please check your downloads folder. An email copy would be sent to ${reportSettings.adminEmail}.`);
                    });
                }
            }
        }
    }, [user, reportSettings, updateReportSettings]);

    // Calculate monthly leaves
    useEffect(() => {
        const currentMonth = format(new Date(), 'yyyy-MM');
        let count = 0;
        Object.keys(attendanceHistory).forEach(date => {
            if (date.startsWith(currentMonth)) {
                const record = attendanceHistory[date];
                if (record.status === 'Leave' || record.status === 'Absent' || (record.totalHours > 0 && record.totalHours < 9)) {
                    count++;
                }
            }
        });
        setLeavesCount(count);
    }, [attendanceHistory]);

    const handleCheckIn = async () => {
        let loc = location;
        if (!loc) {
            try {
                loc = await getCurrentLocation();
            } catch (e) {
                alert("Could not get location: " + e.message);
                return;
            }
        }

        // Calculate distance
        const dist = calculateDistance(
            loc.lat,
            loc.lng,
            companyLocation.lat,
            companyLocation.lng
        );

        // FAIL-CLOSED Security Check
        // Explicitly check for NaN or undefined to prevent bypass
        if (isNaN(dist) || dist === null || dist === undefined) {
            alert("Error: Could not calculate valid distance. Waiting for GPS signal...");
            return;
        }

        if (dist > companyLocation.radius) {
            alert(`You are outside the allowed radius! (Distance: ${Math.round(dist)}m, Allowed: ${companyLocation.radius}m)`);
            return;
        }

        try {
            checkIn(dist, companyLocation, user.id);
        } catch (e) {
            console.error(e);
            alert(e.message);
        }
    };

    const handleCheckOut = () => {
        checkOut(user?.name || 'Employee', user.id);
    };

    const handleDayClick = (date, record) => {
        if (record) {
            alert(`Date: ${format(date, 'yyyy-MM-dd')}\nHours: ${record.totalHours.toFixed(2)}\nStatus: ${record.status}`);
        } else {
            alert("No records for this day.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        Hello, {user?.name?.split(' ')[0] || 'Employee'}! 👋
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        {format(new Date(), 'EEEE, MMMM do yyyy')}
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="ghost" onClick={() => setActiveTab('overview')} className={activeTab === 'overview' ? 'bg-white/20' : ''}>
                        Overview
                    </Button>
                    <Button variant="ghost" onClick={() => setActiveTab('calendar')} className={activeTab === 'calendar' ? 'bg-white/20' : ''}>
                        <CalendarIcon size={18} className="mr-2" />
                        Calendar
                    </Button>
                </div>
            </div>

            {/* Error Banner */}
            {attendanceError && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-100 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AlertTriangle />
                        <span>{attendanceError}</span>
                    </div>
                    <button onClick={clearError} className="text-sm underline hover:text-white">Dismiss</button>
                </div>
            )}

            {/* LOCATION DEBUG PANEL */}
            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-mono space-y-2">
                <div className="flex justify-between items-center">
                    <div className="font-bold text-gray-500 uppercase tracking-wide">🔍 Location Diagnostics</div>
                    <button onClick={getCurrentLocation} className="flex items-center gap-1 text-indigo-500 hover:text-indigo-400">
                        <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} /> Refresh GPS
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-gray-600 dark:text-gray-300">
                    <span>Your Lat:</span> <span className={location ? "text-green-600" : "text-red-500"}>{location?.lat?.toFixed(6) || 'Waiting...'}</span>
                    <span>Your Lng:</span> <span className={location ? "text-green-600" : "text-red-500"}>{location?.lng?.toFixed(6) || 'Waiting...'}</span>

                    <span>Target Lat:</span> <span>{companyLocation?.lat?.toFixed(6)}</span>
                    <span>Target Lng:</span> <span>{companyLocation?.lng?.toFixed(6)}</span>

                    <span>Allowed Radius:</span> <span>{companyLocation?.radius} meters</span>
                    <span>Current Distance:</span>
                    <span className={
                        location && !isNaN(calculateDistance(location.lat, location.lng, companyLocation.lat, companyLocation.lng)) && calculateDistance(location.lat, location.lng, companyLocation.lat, companyLocation.lng) <= companyLocation.radius
                            ? "text-green-600 font-bold"
                            : "text-red-600 font-bold"
                    }>
                        {location && !isNaN(calculateDistance(location.lat, location.lng, companyLocation.lat, companyLocation.lng))
                            ? Math.round(calculateDistance(location.lat, location.lng, companyLocation.lat, companyLocation.lng)) + " meters"
                            : "Calculating..."
                        }
                    </span>
                </div>
                {locationError && <div className="text-red-500 font-bold">GPS Error: {locationError}</div>}
            </div>


            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <GlassCard>
                    <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-2">My Leaves</div>
                    <div className={`text-4xl font-bold ${leavesCount > 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {leavesCount}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">days this month ({'<'}9h)</div>
                </GlassCard>

                <GlassCard>
                    <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-2">Location Status</div>
                    <div className="flex items-center gap-2">
                        {location ? (
                            <>
                                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                                <span className="text-xl font-bold text-gray-800 dark:text-white">Live</span>
                            </>
                        ) : (
                            <>
                                <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></div>
                                <span className="text-xl font-bold text-gray-800 dark:text-white">Locating...</span>
                            </>
                        )}
                    </div>
                </GlassCard>

                {/* Dynamic 3rd Card: Admin Actions or Apply Leave */}
                {user?.role === 'admin' ? (
                    <GlassCard className={pendingRequestsCount > 0 ? "border-l-4 border-l-yellow-400" : ""}>
                        <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-2">Pending Requests</div>
                        <div className="flex items-center gap-2">
                            <Clock className="text-yellow-500" />
                            <span className="text-xl font-bold text-gray-800 dark:text-white">{pendingRequestsCount} Pending</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">Requiring approval</div>
                    </GlassCard>
                ) : (
                    <GlassCard
                        className="cursor-pointer hover:scale-[1.02] transition-transform active:scale-95 bg-indigo-50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800"
                        onClick={() => setIsLeaveModalOpen(true)}
                    >
                        <div className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold uppercase tracking-wider mb-2">Quick Action</div>
                        <div className="flex items-center gap-2">
                            <PlusCircle className="text-indigo-500" />
                            <span className="text-xl font-bold text-indigo-700 dark:text-indigo-300">Apply Leave</span>
                        </div>
                        <div className="text-xs text-indigo-400 mt-1">Sick, Casual, or Earned</div>
                    </GlassCard>
                )}
            </div>

            {/* ADMIN LEAVE REQUESTS PANEL */}
            {user?.role === 'admin' && pendingRequestsCount > 0 && (
                <div className="mt-8">
                    <h3 className="text-lg font-bold text-gray-700 dark:text-white mb-4 flex items-center gap-2">
                        <AlertTriangle size={20} className="text-yellow-500" />
                        Awaiting Approval
                    </h3>
                    <LeaveRequestsList />
                </div>
            )}



            <ApplyLeaveModal isOpen={isLeaveModalOpen} onClose={() => setIsLeaveModalOpen(false)} />


            {/* Main Content Area */}
            {activeTab === 'overview' ? (
                <GlassCard className="flex flex-col items-center justify-center min-h-[400px] gap-8">
                    <div className="relative">
                        {/* Status Ring */}
                        <div className={`w-64 h-64 rounded-full border-8 flex items-center justify-center
                    ${isCheckedIn
                                ? 'border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.3)]'
                                : 'border-white/20 shadow-inner'
                            } transition-all duration-500`}>

                            <div className="text-center">
                                <div className="text-sm text-gray-500 font-semibold mb-2">CURRENT STATUS</div>
                                <div className={`text-3xl font-bold ${isCheckedIn ? 'text-green-500' : 'text-gray-400'}`}>
                                    {isCheckedIn ? 'CHECKED IN' : 'CHECKED OUT'}
                                </div>
                                {isCheckedIn && currentSession && (
                                    <div className="mt-4 font-mono text-xl text-gray-600 dark:text-gray-300">
                                        {format(new Date(currentSession.checkIn), 'HH:mm:ss')}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <Button
                        size="lg"
                        onClick={isCheckedIn ? handleCheckOut : handleCheckIn}
                        isLoading={isLoading}
                        className={`w-64 py-6 text-xl shadow-xl transition-transform active:scale-95
                    ${isCheckedIn
                                ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/30'
                                : 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/30'
                            }`}
                    >
                        {isCheckedIn ? 'Check Out' : 'Check In'}
                    </Button>

                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <MapPin size={16} />
                        {companyLocation ? (
                            <span>Allowed: {companyLocation.radius}m from office</span>
                        ) : (
                            <span className="text-yellow-500">No geo-fence active</span>
                        )}
                    </div>
                </GlassCard>
            ) : (
                <AttendanceCalendar
                    history={attendanceHistory}
                    onDayClick={handleDayClick}
                />
            )}
        </div>
    );
};

export default Dashboard;

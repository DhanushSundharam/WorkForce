import React from 'react';
import { format, eachDayOfInterval } from 'date-fns';
import { Check, X, Clock, Calendar } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import useLeaveStore from '../../store/useLeaveStore';
import useAttendanceStore from '../../store/useAttendanceStore';

const LeaveRequestsList = () => {
    const { getPendingRequests, updateStatus } = useLeaveStore();
    const { updateDayStatus } = useAttendanceStore();
    const requests = getPendingRequests();

    const handleApprove = (req) => {
        // 1. Update Leave Status
        updateStatus(req.id, 'Approved');

        // 2. Update Attendance Calendar
        const start = new Date(req.fromDate);
        const end = new Date(req.toDate);
        const days = eachDayOfInterval({ start, end });

        days.forEach(date => {
            const dateKey = format(date, 'yyyy-MM-dd');
            // Mark as 'Leave' with 0 hours in attendance store
            updateDayStatus(req.userId, dateKey, 'Leave', 0);
        });
    };

    const handleReject = (id) => {
        updateStatus(id, 'Rejected');
    };

    if (requests.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center text-gray-500">
                <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <Check size={24} className="text-gray-400" />
                </div>
                <p>No pending leave requests.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {requests.map((req) => (
                <GlassCard key={req.id} className="!p-4 border-l-4 border-l-yellow-400">
                    <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-gray-800 dark:text-white">{req.userName}</span>
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                                    {req.type}
                                </span>
                            </div>

                            <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2 mb-2">
                                <Calendar size={14} />
                                {format(new Date(req.fromDate), 'MMM d')} - {format(new Date(req.toDate), 'MMM d, yyyy')}
                                <span className="text-xs text-gray-400 ml-2">• Applied {format(new Date(req.appliedOn), 'MMM d')}</span>
                            </div>

                            <p className="text-sm text-gray-500 dark:text-gray-500 italic bg-gray-50 dark:bg-black/20 p-2 rounded-lg">
                                "{req.reason}"
                            </p>
                        </div>

                        <div className="flex flex-col gap-2">
                            <button
                                onClick={() => handleApprove(req)}
                                className="p-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                                title="Approve"
                            >
                                <Check size={18} />
                            </button>
                            <button
                                onClick={() => handleReject(req.id)}
                                className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                                title="Reject"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>
                </GlassCard>
            ))}
        </div>
    );
};

export default LeaveRequestsList;

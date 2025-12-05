import React from 'react';
import { format } from 'date-fns';
import GlassCard from '../ui/GlassCard';

const AttendanceList = ({ history }) => {
    if (!history || history.length === 0) {
        return (
            <GlassCard className="mt-6 text-center py-8">
                <p className="text-gray-500">No attendance records found.</p>
            </GlassCard>
        );
    }

    return (
        <GlassCard className="mt-6 overflow-hidden !p-0">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-white/20 dark:bg-black/20 border-b border-white/10">
                        <tr>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Date</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Status</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Check In</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Check Out</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Location</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                        {history.map((record) => (
                            <tr key={record.id} className="hover:bg-white/10 transition-colors">
                                <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200">
                                    {format(new Date(record.date), 'MMM dd, yyyy')}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 capitalize">
                                        {record.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                    {format(new Date(record.checkInTime), 'hh:mm a')}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                    {record.checkOutTime ? format(new Date(record.checkOutTime), 'hh:mm a') : '-'}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-500 truncate max-w-[150px]">
                                    {record.locationIn ? `${record.locationIn.lat.toFixed(4)}, ${record.locationIn.lng.toFixed(4)}` : '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </GlassCard>
    );
};

export default AttendanceList;

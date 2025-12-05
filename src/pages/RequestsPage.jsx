import React from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import useLeaveStore from '../store/useLeaveStore';
import GlassCard from '../components/ui/GlassCard';

const RequestsPage = () => {
    const { user } = useAuthStore();
    const { getRequestsByUser } = useLeaveStore();

    if (!user) return null;

    const myRequests = getRequestsByUser(user.id);

    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">My Requests</h1>
                <p className="text-gray-500 dark:text-gray-400">View and track your leave history</p>
            </header>

            {myRequests.length === 0 ? (
                <GlassCard className="flex flex-col items-center justify-center p-12 text-center text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                        <FileText size={24} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">No requests yet</h3>
                    <p>Apply for leave from the Dashboard to see it here.</p>
                </GlassCard>
            ) : (
                <div className="grid gap-4">
                    {myRequests.map((req) => (
                        <GlassCard key={req.id} className="flex flex-col md:flex-row gap-6 !p-6 hover:scale-[1.01] transition-transform">
                            {/* Status Stripe */}
                            <div className={`hidden md:block w-1 rounded-full 
                                ${req.status === 'Approved' ? 'bg-green-500' :
                                    req.status === 'Rejected' ? 'bg-red-500' : 'bg-yellow-500'}`}
                            />

                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">{req.type}</h3>
                                        <span className={`md:hidden px-2 py-0.5 rounded text-xs font-bold 
                                            ${req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                req.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {req.status}
                                        </span>
                                    </div>
                                    <div className="hidden md:flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-sm font-bold border
                                            ${req.status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' :
                                                req.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                                            {req.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="max-w-2xl bg-gray-50 dark:bg-black/20 p-3 rounded-lg text-gray-600 dark:text-gray-300 italic mb-4">
                                    "{req.reason}"
                                </div>

                                <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar size={16} className="text-indigo-500" />
                                        <span>
                                            <span className="font-medium text-gray-700 dark:text-gray-200">{format(new Date(req.fromDate), 'MMM d, yyyy')}</span>
                                            <span className="mx-2">to</span>
                                            <span className="font-medium text-gray-700 dark:text-gray-200">{format(new Date(req.toDate), 'MMM d, yyyy')}</span>
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Clock size={16} className="text-gray-400" />
                                        <span>Applied on {format(new Date(req.appliedOn), 'MMM d, HH:mm')}</span>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            )}
        </div>
    );
};

import { FileText } from 'lucide-react';
export default RequestsPage;

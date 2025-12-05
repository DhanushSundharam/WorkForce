import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, getDay, addMonths, subMonths } from 'date-fns';
import GlassCard from '../ui/GlassCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const AttendanceCalendar = ({ history, onDayClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Generate blank spots for start of month
    const startDay = getDay(monthStart);
    const blanks = Array(startDay).fill(null);

    const getDayStatusColor = (date) => {
        const dateKey = format(date, 'yyyy-MM-dd');
        const record = history[dateKey];

        if (!record) return 'bg-gray-100 dark:bg-white/5 text-gray-400'; // No data
        if (record.status === 'Present') return 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-500/30';
        if (record.status === 'Leave') return 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/30';
        return 'bg-gray-100 dark:bg-white/10';
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    return (
        <GlassCard className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <button onClick={prevMonth} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <ChevronLeft size={20} className="text-gray-600 dark:text-gray-300" />
                    </button>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white w-32 text-center">
                        {format(currentDate, 'MMMM yyyy')}
                    </h3>
                    <button onClick={nextMonth} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <ChevronRight size={20} className="text-gray-600 dark:text-gray-300" />
                    </button>
                </div>

                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div> Present
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div> Leave ({'<'}9h)
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-sm font-semibold text-gray-500">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d}>{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
                {blanks.map((_, i) => (
                    <div key={`blank-${i}`} className="h-24" />
                ))}

                {daysInMonth.map((date) => {
                    const dateKey = format(date, 'yyyy-MM-dd');
                    const record = history[dateKey];

                    return (
                        <div
                            key={dateKey}
                            onClick={() => onDayClick && onDayClick(date, record)}
                            className={`h-24 rounded-lg p-2 cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between ${getDayStatusColor(date)}`}
                        >
                            <span className="font-semibold">{format(date, 'd')}</span>

                            {record && (
                                <div className="text-xs">
                                    <div className="font-bold">{record.totalHours.toFixed(1)}h</div>
                                    <div className="truncate md:hidden lg:block">{record.status}</div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </GlassCard>
    );
};

export default AttendanceCalendar;

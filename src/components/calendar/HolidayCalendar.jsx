import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSunday } from 'date-fns';
import GlassCard from '../ui/GlassCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import useHolidayStore from '../../store/useHolidayStore';

const HolidayCalendar = ({ onDateClick, isAdmin }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const { isHoliday } = useHolidayStore();

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Generate blank spots for start of month
    const startDay = getDay(monthStart);
    const blanks = Array(startDay).fill(null);

    const getDayStyle = (date) => {
        const dateKey = format(date, 'yyyy-MM-dd');
        const holiday = isHoliday(dateKey);

        // Priority: Holiday (Orange) > Sunday (Red) > Default
        if (holiday) {
            return {
                className: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-700',
                label: holiday.name
            };
        }

        if (isSunday(date)) {
            return {
                className: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700',
                label: 'Weekly Off'
            };
        }

        return {
            className: 'bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300',
            label: ''
        };
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    return (
        <GlassCard className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={prevMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <ChevronLeft size={24} className="text-gray-600 dark:text-gray-300" />
                    </button>
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white w-48 text-center">
                        {format(currentDate, 'MMMM yyyy')}
                    </h3>
                    <button onClick={nextMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <ChevronRight size={24} className="text-gray-600 dark:text-gray-300" />
                    </button>
                </div>

                <div className="flex flex-wrap justify-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-red-100 border border-red-300"></div>
                        <span className="text-gray-600 dark:text-gray-400">Sunday (Weekly Off)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-orange-100 border border-orange-300"></div>
                        <span className="text-gray-600 dark:text-gray-400">Holiday</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-sm font-bold text-gray-500 uppercase tracking-wider">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="py-2">{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
                {blanks.map((_, i) => (
                    <div key={`blank-${i}`} className="h-24 md:h-32 bg-transparent" />
                ))}

                {daysInMonth.map((date) => {
                    const dateKey = format(date, 'yyyy-MM-dd');
                    const { className, label } = getDayStyle(date);

                    return (
                        <div
                            key={dateKey}
                            onClick={() => onDateClick && onDateClick(date, isHoliday(dateKey))}
                            className={`
                                h-24 md:h-32 rounded-xl p-3 flex flex-col justify-between transition-all duration-200
                                ${className}
                                ${isAdmin ? 'cursor-pointer hover:shadow-lg hover:scale-[1.02]' : ''}
                            `}
                        >
                            <span className="text-lg font-bold opacity-80">{format(date, 'd')}</span>
                            {label && (
                                <span className="text-xs md:text-sm font-medium truncate w-full px-1 py-0.5 rounded bg-white/30 backdrop-blur-sm">
                                    {label}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </GlassCard>
    );
};

export default HolidayCalendar;

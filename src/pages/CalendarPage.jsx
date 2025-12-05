import React, { useState } from 'react';
import { format } from 'date-fns';
import useAuthStore from '../store/useAuthStore';
import useHolidayStore from '../store/useHolidayStore';
import HolidayCalendar from '../components/calendar/HolidayCalendar';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Calendar as CalendarIcon, Plus, X, Trash2 } from 'lucide-react';

const CalendarPage = () => {
    const { user } = useAuthStore();
    const { addHoliday, removeHoliday } = useHolidayStore();
    const isAdmin = user?.role === 'admin';

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedHoliday, setSelectedHoliday] = useState(null);

    const handleDateClick = (date, existingHoliday) => {
        if (!isAdmin) return;

        const dateKey = format(date, 'yyyy-MM-dd');
        setSelectedDate(dateKey);
        setSelectedHoliday(existingHoliday);
        setModalOpen(true);
    };

    const handleSaveHoliday = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const name = formData.get('name');

        if (name) {
            addHoliday({ date: selectedDate, name, type: 'holiday' });
            setModalOpen(false);
        }
    };

    const handleDeleteHoliday = () => {
        if (selectedDate) {
            removeHoliday(selectedDate);
            setModalOpen(false);
        }
    };

    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                    <CalendarIcon className="text-indigo-500" />
                    Company Calendar
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">
                    View holidays and weekly offs. {isAdmin && "Click on any date to manage holidays."}
                </p>
            </header>

            <HolidayCalendar onDateClick={handleDateClick} isAdmin={isAdmin} />

            {/* Add/Edit Holiday Modal */}
            {modalOpen && isAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                                {selectedHoliday ? 'Edit Holiday' : 'Add Holiday'}
                            </h3>
                            <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mb-6 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-center">
                            <span className="block text-sm text-indigo-600 dark:text-indigo-400 font-medium uppercase tracking-wide">Selected Date</span>
                            <span className="block text-lg font-bold text-gray-800 dark:text-white mt-1">
                                {format(new Date(selectedDate), 'MMMM do, yyyy')}
                            </span>
                        </div>

                        {selectedHoliday ? (
                            <div className="space-y-4">
                                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 rounded-xl">
                                    <p className="text-orange-800 dark:text-orange-200 font-medium text-center">
                                        {selectedHoliday.name}
                                    </p>
                                </div>
                                <Button
                                    className="w-full bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                                    onClick={handleDeleteHoliday}
                                >
                                    <Trash2 size={16} className="mr-2" />
                                    Remove Holiday
                                </Button>
                            </div>
                        ) : (
                            <form onSubmit={handleSaveHoliday} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Holiday Name</label>
                                    <Input name="name" placeholder="e.g. Founder's Day" autoFocus required />
                                </div>
                                <Button type="submit" className="w-full">
                                    <Plus size={16} className="mr-2" />
                                    Add Holiday
                                </Button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarPage;

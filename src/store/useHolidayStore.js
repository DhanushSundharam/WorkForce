import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const defaultHolidays = [
    { date: '2024-01-01', name: 'New Year Day' },
    { date: '2024-01-15', name: 'Pongal / Makar Sankranti' },
    { date: '2024-01-26', name: 'Republic Day' },
    { date: '2024-03-25', name: 'Holi' },
    { date: '2024-04-09', name: 'Ugadi' },
    { date: '2024-04-10', name: 'Ramzan / Eid' },
    { date: '2024-05-01', name: 'Labour Day' },
    { date: '2024-08-15', name: 'Independence Day' },
    { date: '2024-09-07', name: 'Ganesh Chaturthi' },
    { date: '2024-10-02', name: 'Gandhi Jayanti' },
    { date: '2024-10-12', name: 'Dussehra' },
    { date: '2024-10-31', name: 'Diwali' },
    { date: '2024-12-25', name: 'Christmas' }
];

const useHolidayStore = create(
    persist(
        (set, get) => ({
            holidays: defaultHolidays,

            addHoliday: (holiday) => set((state) => ({
                holidays: [...state.holidays, holiday]
            })),

            removeHoliday: (date) => set((state) => ({
                holidays: state.holidays.filter(h => h.date !== date)
            })),

            isHoliday: (dateKey) => {
                return get().holidays.find(h => h.date === dateKey);
            },

            resetHolidays: () => set({ holidays: defaultHolidays })
        }),
        {
            name: 'holiday-storage',
        }
    )
);

export default useHolidayStore;

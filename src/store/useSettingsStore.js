import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useSettingsStore = create(
    persist(
        (set) => ({
            theme: 'light',
            companyLocation: {
                lat: 12.9716, // Example: Bangalore
                lng: 77.5946,
                radius: 200, // meters
                name: 'Tech Park Office'
            },

            toggleTheme: () => set(state => ({
                theme: state.theme === 'light' ? 'dark' : 'light'
            })),

            updateCompanyLocation: (location) => set({ companyLocation: location }),

            // Automated Reporting
            reportSettings: {
                enabled: false,
                dayOfMonth: 5,
                timeOfDay: "09:00", // Default 9 AM
                adminEmail: '',
                lastReportMonth: null // Stores 'YYYY-MM' of last sent report
            },
            updateReportSettings: (settings) => set((state) => ({
                reportSettings: { ...state.reportSettings, ...settings }
            }))
        }),
        {
            name: 'settings-storage',
        }
    )
);

export default useSettingsStore;

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { differenceInMilliseconds, format } from 'date-fns';

const useAttendanceStore = create(
    persist(
        (set, get) => ({
            // History structure: { [userId]: { [dateString]: { totalHours, status, sessions: [] } } }
            attendanceHistory: {},
            notifications: [],
            // Current sessions keyed by userId: { [userId]: { id, checkIn, checkOut } }
            currentSessions: {},
            error: null,

            // Helper to get a user's session
            getSession: (userId) => get().currentSessions?.[userId] || null,

            // Helper to get a user's history
            getHistory: (userId) => get().attendanceHistory?.[userId] || {},

            checkIn: (distance, companyLocation, userId) => {
                if (!userId) throw new Error("User ID required for Check-In");

                // Validation Logic
                if (!companyLocation) {
                    set({ error: 'Company location not set by Admin.' });
                    throw new Error('Company location not set');
                }

                const distVal = parseFloat(distance);
                const radiusVal = parseFloat(companyLocation.radius);

                // FAIL-CLOSED: Block if distance is invalid (NaN) or too far
                if (isNaN(distVal) || distVal > radiusVal) {
                    const msg = isNaN(distVal)
                        ? "Invalid GPS data. Please try again."
                        : `You are too far! (${Math.round(distVal)}m). Max allowed: ${radiusVal}m.`;
                    set({ error: msg });
                    throw new Error(msg);
                }

                set(state => ({
                    currentSessions: {
                        ...state.currentSessions,
                        [userId]: {
                            id: Date.now(),
                            checkIn: new Date().toISOString(),
                            checkOut: null
                        }
                    },
                    error: null
                }));
            },

            checkOut: (userName, userId) => {
                if (!userId) return;
                const { currentSessions, attendanceHistory, notifications } = get();
                const currentSession = currentSessions[userId];

                if (!currentSession) return;

                const checkOutTime = new Date().toISOString();
                const checkInTime = new Date(currentSession.checkIn);
                const durationMs = differenceInMilliseconds(new Date(checkOutTime), checkInTime);
                const durationHours = durationMs / (1000 * 60 * 60);

                const dateKey = format(checkInTime, 'yyyy-MM-dd');

                // Get user's history
                const userHistory = attendanceHistory[userId] || {};
                // Get existing day record or initialize
                const dayRecord = userHistory[dateKey] || { totalHours: 0, sessions: [], status: 'Absent' };

                // Update totals
                const newTotalHours = dayRecord.totalHours + durationHours;

                // Determine Status
                let status = 'Leave'; // Default if < 9
                if (newTotalHours >= 9) status = 'Present';

                // NOTIFICATION LOGIC
                let newNotifications = [...(notifications || [])];
                const notifId = Date.now();

                if (newTotalHours < 9) {
                    newNotifications.unshift({
                        id: notifId,
                        title: 'Short Duration Alert',
                        message: `${userName} worked ${newTotalHours.toFixed(2)}h today (Target: 9h). Marked as Leave.`,
                        time: checkOutTime,
                        read: false,
                        type: 'warning',
                        targetRole: 'admin',
                        userId: userId // Tag notification with user ID
                    });
                } else if (newTotalHours >= 9 && dayRecord.totalHours < 9) {
                    newNotifications.unshift({
                        id: notifId,
                        title: 'Goal Reached!',
                        message: `You completed ${newTotalHours.toFixed(2)}h today. Great job!`,
                        time: checkOutTime,
                        read: false,
                        type: 'success',
                        targetRole: 'employee',
                        targetUserId: userId // Only this user sees it
                    });
                }

                const updatedDayRecord = {
                    ...dayRecord,
                    totalHours: newTotalHours,
                    status: status,
                    sessions: [...dayRecord.sessions, { ...currentSession, checkOut: checkOutTime, duration: durationHours }]
                };

                // Clear session and update history
                const newSessions = { ...currentSessions };
                delete newSessions[userId];

                set({
                    currentSessions: newSessions,
                    notifications: newNotifications,
                    attendanceHistory: {
                        ...attendanceHistory,
                        [userId]: {
                            ...userHistory,
                            [dateKey]: updatedDayRecord
                        }
                    }
                });
            },

            // Admin Override
            updateDayStatus: (userId, dateKey, newStatus, newTotalHours) => {
                set(state => {
                    const userHistory = state.attendanceHistory[userId] || {};
                    const dayRecord = userHistory[dateKey] || { totalHours: 0, sessions: [], status: 'Absent' };

                    return {
                        attendanceHistory: {
                            ...state.attendanceHistory,
                            [userId]: {
                                ...userHistory,
                                [dateKey]: {
                                    ...dayRecord,
                                    status: newStatus,
                                    totalHours: newTotalHours !== undefined ? newTotalHours : dayRecord.totalHours
                                }
                            }
                        }
                    };
                });
            },

            markRead: (id) => {
                set(state => ({
                    notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
                }));
            },

            clearNotifications: () => set({ notifications: [] }),
            clearError: () => set({ error: null })
        }),
        {
            name: 'attendance-storage-v2', // Versioned to allow clean slate
        }
    )
);

export default useAttendanceStore;

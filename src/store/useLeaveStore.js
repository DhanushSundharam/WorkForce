import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

const useLeaveStore = create(
    persist(
        (set, get) => ({
            requests: [], // { id, userId, userName, fromDate, toDate, type, reason, status: 'Pending'|'Approved'|'Rejected', appliedOn }

            addRequest: (request) => set((state) => ({
                requests: [
                    ...state.requests,
                    {
                        ...request,
                        id: uuidv4(),
                        status: 'Pending',
                        appliedOn: new Date().toISOString()
                    }
                ]
            })),

            updateStatus: (id, status) => set((state) => ({
                requests: state.requests.map(req =>
                    req.id === id ? { ...req, status } : req
                )
            })),

            getRequestsByUser: (userId) => {
                return get().requests.filter(req => req.userId === userId).sort((a, b) => new Date(b.appliedOn) - new Date(a.appliedOn));
            },

            getPendingRequests: () => {
                return get().requests.filter(req => req.status === 'Pending').sort((a, b) => new Date(a.appliedOn) - new Date(b.appliedOn));
            }
        }),
        {
            name: 'leave-requests-storage',
        }
    )
);

export default useLeaveStore;

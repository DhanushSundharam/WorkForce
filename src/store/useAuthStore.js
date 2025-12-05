import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            users: [
                {
                    id: 'admin-1',
                    name: 'Admin User',
                    email: 'admin@company.com',
                    password: 'password123',
                    role: 'admin',
                    dob: '1990-01-01',
                    age: 33,
                    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff'
                },
                {
                    id: 'emp-1',
                    name: 'Alex Johnson',
                    email: 'employee@company.com',
                    password: 'password123',
                    role: 'employee',
                    dob: '1995-05-15',
                    age: 28,
                    avatar: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=random'
                }
            ],
            isAuthenticated: false,
            isLoading: false,
            error: null,

            login: async (email, password) => {
                set({ isLoading: true, error: null });
                // Simulate network delay
                await new Promise(resolve => setTimeout(resolve, 1000));

                const { users } = get();
                const foundUser = users.find(u => u.email === email && u.password === password);

                if (foundUser) {
                    set({
                        user: foundUser,
                        isAuthenticated: true,
                        isLoading: false
                    });
                    return true;
                } else {
                    set({
                        isLoading: false,
                        error: 'Invalid email or password'
                    });
                    return false;
                }
            },

            register: async (userData) => {
                set({ isLoading: true, error: null });
                await new Promise(resolve => setTimeout(resolve, 1000));

                const { users } = get();
                if (users.find(u => u.email === userData.email)) {
                    set({ isLoading: false, error: 'Email already exists' });
                    return false;
                }

                const newUser = {
                    id: Date.now().toString(),
                    role: 'employee', // Default role
                    avatar: `https://ui-avatars.com/api/?name=${userData.name.replace(' ', '+')}&background=random`,
                    ...userData
                };

                set(state => ({
                    users: [...state.users, newUser],
                    user: newUser,
                    isAuthenticated: true,
                    isLoading: false
                }));
                return true;
            },

            bulkRegister: async (newUsersList) => {
                set({ isLoading: true, error: null });

                // Simulate delay
                await new Promise(resolve => setTimeout(resolve, 500));

                const { users } = get();
                const processedUsers = [];
                let duplicateCount = 0;

                newUsersList.forEach((user, index) => {
                    // Check for duplicate email
                    if (users.some(u => u.email === user.email) || processedUsers.some(u => u.email === user.email)) {
                        duplicateCount++;
                        return;
                    }

                    processedUsers.push({
                        id: `imported-${Date.now()}-${index}`,
                        name: user.name || 'Unknown User',
                        email: user.email,
                        password: user.password || 'password123', // Default
                        role: user.role && (user.role === 'admin' || user.role === 'employee') ? user.role : 'employee',
                        age: user.age || null,
                        dob: user.dob || null,
                        avatar: `https://ui-avatars.com/api/?name=${(user.name || 'U').replace(' ', '+')}&background=random`
                    });
                });

                if (processedUsers.length === 0) {
                    set({ isLoading: false, error: duplicateCount > 0 ? 'All users were duplicates' : 'No valid users found' });
                    return { success: false, count: 0, duplicates: duplicateCount };
                }

                set(state => ({
                    users: [...state.users, ...processedUsers],
                    isLoading: false
                }));

                return { success: true, count: processedUsers.length, duplicates: duplicateCount };
            },

            logout: () => {
                set({ user: null, isAuthenticated: false });
            },

            updateRole: (userId, newRole) => {
                set(state => {
                    const updatedUsers = state.users.map(u =>
                        u.id === userId ? { ...u, role: newRole } : u
                    );
                    // If updating current user, update session too
                    const updatedCurrentUser = state.user?.id === userId
                        ? { ...state.user, role: newRole }
                        : state.user;

                    return { users: updatedUsers, user: updatedCurrentUser };
                });
            },

            updateUser: (userId, updates) => {
                set(state => {
                    const updatedUsers = state.users.map(u =>
                        u.id === userId ? { ...u, ...updates } : u
                    );
                    const updatedCurrentUser = state.user?.id === userId
                        ? { ...state.user, ...updates }
                        : state.user;
                    return { users: updatedUsers, user: updatedCurrentUser };
                });
            },

            deleteUser: (userId) => {
                set(state => {
                    // Prevent deleting self (though UI should block this too)
                    if (state.user?.id === userId) return {};
                    return {
                        users: state.users.filter(u => u.id !== userId)
                    };
                });
            },

            clearError: () => set({ error: null })
        }),
        {
            name: 'auth-storage',
        }
    )
);

export default useAuthStore;

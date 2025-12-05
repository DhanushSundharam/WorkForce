import React from 'react';
import { format } from 'date-fns';
import useAuthStore from '../../store/useAuthStore';
import useAttendanceStore from '../../store/useAttendanceStore';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import AttendanceCalendar from '../../components/calendar/AttendanceCalendar';
import { Shield, ShieldOff, User, Download, Upload, Search, Edit2, Trash2, X, Calendar as CalendarIcon } from 'lucide-react';
import * as XLSX from 'xlsx';

const Employees = () => {
    const { users, updateRole, updateUser, deleteUser, user: currentUser, bulkRegister } = useAuthStore();
    const { attendanceHistory, updateDayStatus } = useAttendanceStore(); // Get full history & update action
    const fileInputRef = React.useRef(null);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [selectedUserStats, setSelectedUserStats] = React.useState(null);
    const [editingUser, setEditingUser] = React.useState(null);
    const [calendarUser, setCalendarUser] = React.useState(null);
    const [editingDay, setEditingDay] = React.useState(null);

    // Filter Users
    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleToggleRole = (targetUser) => {
        const newRole = targetUser.role === 'admin' ? 'employee' : 'admin';
        updateRole(targetUser.id, newRole);
    };

    const handleDeleteUser = (targetUser, e) => {
        e.stopPropagation();
        if (window.confirm(`Are you sure you want to permanently delete ${targetUser.name}?`)) {
            deleteUser(targetUser.id);
        }
    };

    const handleEditClick = (targetUser, e) => {
        e.stopPropagation();
        setEditingUser(targetUser);
    };

    const handleCalendarClick = (targetUser, e) => {
        e.stopPropagation();
        setCalendarUser(targetUser);
    };

    const handleDayClick = (date, record) => {
        // Open edit modal for this day
        setEditingDay({
            date: date,
            dateKey: format(date, 'yyyy-MM-dd'),
            status: record?.status || 'Absent',
            totalHours: record?.totalHours || 0
        });
    };

    const handleSaveDayEdit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newStatus = formData.get('status');
        const newHours = parseFloat(formData.get('hours'));

        updateDayStatus(calendarUser.id, editingDay.dateKey, newStatus, newHours);
        setEditingDay(null);
    };

    const handleSaveEdit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        const updates = {
            name: formData.get('name'),
            email: formData.get('email'),
            role: formData.get('role'),
            age: formData.get('age'),
            dob: formData.get('dob'),
        };

        // Only update password if user typed something
        const pass = formData.get('password');
        if (pass && pass.trim() !== '') {
            updates.password = pass;
        }

        updateUser(editingUser.id, updates);
        setEditingUser(null);
    };

    const handleViewStats = (user) => {
        const userHistory = attendanceHistory[user.id] || {};
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

        let totalDays = 0;
        let presentDays = 0;
        let leaves = 0;
        let totalHours = 0;

        // Calculate Stats for Current Month
        Object.keys(userHistory).forEach(date => {
            if (date.startsWith(currentMonth)) {
                totalDays++;
                const record = userHistory[date];
                totalHours += record.totalHours;
                if (record.status === 'Present') presentDays++;
                if (record.status === 'Leave' || record.status === 'Absent' || record.totalHours < 9) leaves++;
            }
        });

        const presencePercentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : 0;

        setSelectedUserStats({
            user,
            month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
            presentDays,
            leaves,
            totalHours: totalHours.toFixed(1),
            presencePercentage
        });
    };

    const handleExport = () => {
        const worksheet = XLSX.utils.json_to_sheet(users);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");
        XLSX.writeFile(workbook, "employees_list.xlsx");
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const data = new Uint8Array(evt.target.result);
                const wb = XLSX.read(data, { type: 'array' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const jsonData = XLSX.utils.sheet_to_json(ws);

                if (jsonData.length === 0) {
                    alert("The file appears to be empty.");
                    return;
                }

                // Flexible Column Mapping: Normalize keys to lowercase
                const cleanData = jsonData.map(row => {
                    const normalizedRow = {};
                    Object.keys(row).forEach(key => {
                        normalizedRow[key.toLowerCase().trim()] = row[key];
                    });

                    return {
                        name: normalizedRow.name || normalizedRow['full name'] || 'Unknown',
                        email: normalizedRow.email || normalizedRow['e-mail'] || normalizedRow['email address'],
                        password: normalizedRow.password || 'password123',
                        role: normalizedRow.role || 'employee',
                        age: normalizedRow.age,
                        dob: normalizedRow.dob || normalizedRow['date of birth']
                    };
                }).filter(u => u.email); // Must have email

                if (cleanData.length === 0) {
                    alert("No valid records found. Please ensure your file has an 'email' column.");
                    return;
                }

                const result = await bulkRegister(cleanData);
                if (result.success) {
                    alert(`Successfully imported ${result.count} users! (${result.duplicates} duplicates skipped)`);
                } else {
                    alert(`Import Failed: ${result.duplicates > 0 ? 'All users were duplicates' : 'Unknown error'}`);
                }
            } catch (err) {
                console.error("Import Error:", err);
                alert("Failed to parse file. Please ensure it is a valid Excel or CSV file.");
            }
        };
        reader.readAsArrayBuffer(file);
        // Clear input
        e.target.value = null;
    };

    const onImportIconClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className="space-y-6">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Employee Management</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage user roles and permissions.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" onClick={handleExport}>
                        <Download size={16} className="mr-2" />
                        Export
                    </Button>

                    <input
                        type="file"
                        ref={fileInputRef}
                        accept=".xlsx, .xls, .csv"
                        onChange={handleImport}
                        className="hidden"
                    />
                    <Button onClick={onImportIconClick}>
                        <Upload size={16} className="mr-2" />
                        Import CSV/Excel
                    </Button>
                </div>
            </header>

            {/* Search Bar */}
            <GlassCard className="mb-6 !p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search employees by name, email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-transparent border-b border-gray-200 dark:border-gray-700 focus:outline-none focus:border-indigo-500 text-gray-800 dark:text-white transition-colors"
                    />
                </div>
            </GlassCard>

            <GlassCard className="!p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/20 dark:bg-black/20 border-b border-white/10">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">User</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Role</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Details</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {filteredUsers.map((u) => (
                                <tr key={u.id} className="hover:bg-white/10 transition-colors cursor-pointer" onClick={() => handleViewStats(u)}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full" />
                                            <div>
                                                <p className="font-medium text-gray-800 dark:text-white">{u.name}</p>
                                                <p className="text-xs text-gray-500">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                      ${u.role === 'admin'
                                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                            }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <p>Age: {u.age || '-'}</p>
                                        <p>DOB: {u.dob || '-'}</p>
                                    </td>
                                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                                        {u.id !== currentUser.id && (
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={(e) => handleCalendarClick(u, e)}
                                                    className="text-indigo-500 hover:bg-indigo-50"
                                                    title="View Calendar"
                                                >
                                                    <CalendarIcon size={14} />
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={(e) => handleEditClick(u, e)}
                                                >
                                                    <Edit2 size={14} />
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleToggleRole(u)}
                                                    className={u.role === 'admin' ? 'text-orange-500 hover:bg-orange-50' : 'text-blue-500 hover:bg-blue-50'}
                                                    title={u.role === 'admin' ? 'Demote to Employee' : 'Promote to Admin'}
                                                >
                                                    {u.role === 'admin' ? <ShieldOff size={14} /> : <Shield size={14} />}
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={(e) => handleDeleteUser(u, e)}
                                                    className="text-red-500 hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </GlassCard>

            {/* Stats Modal */}
            {selectedUserStats && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedUserStats(null)}>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-4 mb-6">
                            <img src={selectedUserStats.user.avatar} className="w-16 h-16 rounded-full border-4 border-indigo-100 dark:border-indigo-900" />
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 dark:text-white">{selectedUserStats.user.name}</h2>
                                <p className="text-sm text-gray-500">{selectedUserStats.month} Statistics</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl text-center">
                                <div className="text-3xl font-bold text-red-600 dark:text-red-400">{selectedUserStats.leaves}</div>
                                <div className="text-xs font-medium text-red-800 dark:text-red-300 mt-1">Leaves Taken</div>
                            </div>
                            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-center">
                                <div className="text-3xl font-bold text-green-600 dark:text-green-400">{selectedUserStats.presencePercentage}%</div>
                                <div className="text-xs font-medium text-green-800 dark:text-green-300 mt-1">Presence</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-500">Total Hours Worked</span>
                                <span className="font-mono font-bold text-gray-800 dark:text-white">{selectedUserStats.totalHours}h</span>
                            </div>
                            <div className="flex justify-between text-sm p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-500">Leaves Available</span>
                                <span className="font-mono font-bold text-gray-800 dark:text-white">12</span>
                            </div>
                        </div>

                        <Button className="w-full mt-6" onClick={() => setSelectedUserStats(null)}>
                            Close
                        </Button>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md" onClick={() => setEditingUser(null)}>
                    <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg p-8 shadow-2xl animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-800" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Edit Employee</h2>
                            <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                                <Input name="name" defaultValue={editingUser.name} required />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                <Input name="email" type="email" defaultValue={editingUser.email} required />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                                    <select name="role" defaultValue={editingUser.role} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all">
                                        <option value="employee">Employee</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                                    <Input name="password" type="password" placeholder="Leave blank to keep same" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Age</label>
                                    <Input name="age" type="number" defaultValue={editingUser.age} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                                    <Input name="dob" type="date" defaultValue={editingUser.dob} />
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <Button type="button" variant="ghost" onClick={() => setEditingUser(null)} className="flex-1">
                                    Cancel
                                </Button>
                                <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white">
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Calendar View Modal */}
            {calendarUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md" onClick={() => setCalendarUser(null)}>
                    <div className="w-full max-w-4xl p-6 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => setCalendarUser(null)}
                            className="absolute top-0 right-0 p-2 text-white/70 hover:text-white bg-black/50 rounded-full backdrop-blur-sm -mr-2 -mt-2 z-10"
                        >
                            <X size={20} />
                        </button>

                        <div className="bg-white/90 dark:bg-gray-900/90 rounded-2xl p-6 shadow-2xl backdrop-blur-xl border border-white/20 dark:border-gray-700">
                            <div className="flex items-center gap-4 mb-6">
                                <img src={calendarUser.avatar} className="w-12 h-12 rounded-full ring-2 ring-indigo-500" />
                                <div className="text-gray-800 dark:text-white">
                                    <h2 className="text-xl font-bold">{calendarUser.name}'s Schedule</h2>
                                    <p className="text-sm opacity-70">Click on any day to modify attendance</p>
                                </div>
                            </div>

                            <AttendanceCalendar
                                history={attendanceHistory[calendarUser.id] || {}}
                                onDayClick={handleDayClick}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Day Edit Modal (Nested) */}
            {editingDay && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm" onClick={() => setEditingDay(null)}>
                    <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                            Edit Attendance: {new Date(editingDay.date).toLocaleDateString()}
                        </h3>

                        <form onSubmit={handleSaveDayEdit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                                <select
                                    name="status"
                                    defaultValue={editingDay.status}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                >
                                    <option value="Present">Present</option>
                                    <option value="Leave">Leave</option>
                                    <option value="Absent">Absent</option>
                                    <option value="Weekend">Weekend</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hours Worked</label>
                                <Input name="hours" type="number" step="0.5" defaultValue={editingDay.totalHours} />
                            </div>

                            <div className="pt-2 flex gap-3">
                                <Button type="button" variant="ghost" onClick={() => setEditingDay(null)} className="flex-1">
                                    Cancel
                                </Button>
                                <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white">
                                    Save
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Employees;

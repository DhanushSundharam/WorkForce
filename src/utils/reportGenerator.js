import * as XLSX from 'xlsx';
import { format } from 'date-fns';

export const generateMonthlyExcel = (employees, attendanceHistory) => {
    // 1. Prepare Data
    const data = employees.map(emp => {
        const history = attendanceHistory[emp.id] || [];

        // Calculate Stats
        const presentDays = history.filter(d => d.status === 'Present').length;
        const absentDays = history.filter(d => d.status === 'Absent').length;
        const leaveDays = history.filter(d => d.status === 'Leave').length;
        const totalHours = history.reduce((sum, d) => sum + (d.workingHours || 0), 0);

        return {
            'Employee ID': emp.employeeId,
            'Name': emp.name,
            'Department': emp.department,
            'Role': emp.role,
            'Present (Days)': presentDays,
            'Absent (Days)': absentDays,
            'Leaves (Days)': leaveDays,
            'Total Working Hours': totalHours.toFixed(1),
            // Add daily breakdown if needed, but summary is usually better for email reports
        };
    });

    // 2. Create Workbook
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Monthly Report");

    // 3. Generate File
    const fileName = `Attendance_Report_${format(new Date(), 'yyyy_MM')}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    return fileName;
};

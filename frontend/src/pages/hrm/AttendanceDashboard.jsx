import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Calendar, CheckCircle2, XCircle,
    Clock, AlertCircle, Save,
    ChevronLeft, ChevronRight, Download,
    FileUp, Filter, Search
} from 'lucide-react';
import { hrmApi } from '@/api';
import { toast } from 'react-hot-toast';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

const AttendanceDashboard = () => {
    const queryClient = useQueryClient();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [searchTerm, setSearchTerm] = useState('');
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [bulkDate, setBulkDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [bulkStatuses, setBulkStatuses] = useState({});

    const { data: employeesData } = useQuery({
        queryKey: ['hrm', 'employees', 'active'],
        queryFn: () => hrmApi.getEmployees({ is_active: true }).then(res => res.data)
    });
    const employees = Array.isArray(employeesData?.results) ? employeesData.results : (Array.isArray(employeesData) ? employeesData : []);

    const { data: attendanceData, isLoading } = useQuery({
        queryKey: ['hrm', 'attendance', format(currentDate, 'yyyy-MM')],
        queryFn: () => hrmApi.getAttendance({
            month: currentDate.getMonth() + 1,
            year: currentDate.getFullYear()
        }).then(res => res.data)
    });
    const attendance = Array.isArray(attendanceData?.results) ? attendanceData.results : (Array.isArray(attendanceData) ? attendanceData : []);

    const bulkMarkMutation = useMutation({
        mutationFn: (data) => Promise.all(
            Object.entries(data).map(([empId, status]) =>
                hrmApi.markAttendance({ employee: empId, date: bulkDate, status })
            )
        ),
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'attendance']);
            toast.success('Bulk attendance updated');
            setShowBulkModal(false);
        }
    });

    const handleBulkSubmit = () => {
        bulkMarkMutation.mutate(bulkStatuses);
    };

    const days = eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate)
    });

    const getStatusColor = (status) => {
        const colors = {
            present: 'bg-emerald-500',
            absent: 'bg-rose-500',
            late: 'bg-amber-500',
            half_day: 'bg-orange-500',
            leave: 'bg-indigo-500',
            holiday: 'bg-gray-400'
        };
        return colors[status] || 'bg-gray-100';
    };

    return (
        <div className="p-8 space-y-6 max-w-7xl mx-auto">
            {/* Header Controls */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Attendance Logs</h1>
                    <p className="text-gray-500 mt-1">Track daily time logs and monthly attendance patterns.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowBulkModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-sm"
                    >
                        <CheckCircle2 size={18} />
                        Bulk Mark Attendance
                    </button>
                    <button className="flex items-center gap-2 bg-white border border-gray-200 px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-all font-semibold shadow-sm text-gray-600">
                        <FileUp size={18} />
                        Import Biometric
                    </button>
                    <div className="flex bg-white rounded-xl border border-gray-200 p-1 shadow-sm font-bold">
                        <button
                            onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
                            className="p-2 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div className="px-4 py-2 text-sm min-w-[140px] text-center uppercase tracking-widest text-gray-900">
                            {format(currentDate, 'MMMM yyyy')}
                        </div>
                        <button
                            onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
                            className="p-2 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Avg. Attendance', value: '94%', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Late Entries', value: '12', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'On Leave Today', value: '03', icon: FileUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Holiday Count', value: '08', icon: Calendar, color: 'text-gray-600', bg: 'bg-gray-50' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Attendance Sheet */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/80">
                                <th className="py-4 px-6 border-b border-gray-100 sticky left-0 bg-gray-50 z-10 w-64 shadow-sm">
                                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Employee</span>
                                </th>
                                {days.map(day => (
                                    <th key={day.toString()} className="py-2 px-1 border-b border-gray-100 min-w-[36px] text-center border-l border-gray-100/50">
                                        <div className="text-[10px] font-bold text-gray-400 uppercase">{format(day, 'EEE')}</div>
                                        <div className={`text-xs font-bold mt-1 ${format(day, 'EEE') === 'Sun' ? 'text-rose-500' : 'text-gray-900'}`}>
                                            {format(day, 'd')}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50/50">
                            {employees.map(emp => (
                                <tr key={emp.id} className="hover:bg-gray-50/30 transition-colors">
                                    <td className="py-4 px-6 border-r border-gray-100 sticky left-0 bg-white z-10 shadow-sm">
                                        <div className="font-bold text-gray-900 text-sm whitespace-nowrap">{emp.full_name}</div>
                                        <div className="text-[10px] text-gray-400 font-mono mt-0.5">{emp.emp_id}</div>
                                    </td>
                                    {days.map(day => {
                                        const record = attendance.find(a => a.employee === emp.id && isSameDay(new Date(a.date), day));
                                        return (
                                            <td key={day.toString()} className="p-1 text-center border-l border-gray-100/30">
                                                <div
                                                    className={`h-6 w-6 rounded-md mx-auto relative group cursor-help transition-transform hover:scale-125
                                                        ${record ? getStatusColor(record.status) : 'bg-gray-50 hover:bg-gray-100'}
                                                    `}
                                                >
                                                    {record && (
                                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                                                            <div className="bg-gray-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap shadow-xl">
                                                                {record.status.toUpperCase()}
                                                                {record.check_in && ` | In: ${record.check_in}`}
                                                            </div>
                                                            <div className="w-2 h-2 bg-gray-900 rotate-45 mx-auto -mt-1" />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-6 py-4 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                {[
                    { label: 'Present', color: 'bg-emerald-500' },
                    { label: 'Absent', color: 'bg-rose-500' },
                    { label: 'Late', color: 'bg-amber-500' },
                    { label: 'Half Day', color: 'bg-orange-500' },
                    { label: 'Leave', color: 'bg-indigo-500' },
                    { label: 'Holiday', color: 'bg-gray-400' },
                    { label: 'No Data', color: 'bg-gray-100' },
                ].map((l, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <div className={`h-3 w-3 rounded ${l.color}`} />
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{l.label}</span>
                    </div>
                ))}
            </div>
            {/* Bulk Attendance Modal */}
            {showBulkModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-3xl">
                            <div>
                                <h3 className="text-xl font-black text-gray-900">Bulk Attendance</h3>
                                <p className="text-xs text-gray-500">Marking attendance for all employees at once.</p>
                            </div>
                            <button onClick={() => setShowBulkModal(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                                <XCircle size={24} className="text-gray-400" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 overflow-y-auto">
                            <div className="flex items-center gap-4 bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                                <Calendar className="text-indigo-600" />
                                <div className="flex-1">
                                    <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Select Date</label>
                                    <input
                                        type="date"
                                        value={bulkDate}
                                        onChange={(e) => setBulkDate(e.target.value)}
                                        className="w-full bg-transparent border-none p-0 font-bold text-indigo-900 focus:ring-0"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                {employees.map(emp => (
                                    <div key={emp.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100/80 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-indigo-600 border border-indigo-100 shadow-sm">
                                                {emp.full_name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{emp.full_name}</p>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{emp.emp_id}</p>
                                            </div>
                                        </div>
                                        <select
                                            value={bulkStatuses[emp.id] || 'present'}
                                            onChange={(e) => setBulkStatuses(prev => ({ ...prev, [emp.id]: e.target.value }))}
                                            className="bg-white border-gray-200 rounded-xl px-4 py-2 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 transition-all border shadow-sm"
                                        >
                                            <option value="present">Present</option>
                                            <option value="absent">Absent</option>
                                            <option value="late">Late</option>
                                            <option value="half_day">Half Day</option>
                                            <option value="leave">Leave</option>
                                            <option value="holiday">Holiday</option>
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-100 flex gap-3">
                            <button
                                onClick={() => setShowBulkModal(false)}
                                className="flex-1 px-6 py-3 border border-gray-200 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBulkSubmit}
                                disabled={bulkMarkMutation.isPending}
                                className="flex-2 px-10 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95 disabled:opacity-50"
                            >
                                {bulkMarkMutation.isPending ? 'Saving...' : 'Confirm Attendance'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceDashboard;

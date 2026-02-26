import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Send, CheckCircle, XCircle,
    Calendar, Info, Plus,
    Filter, Clock, User, X
} from 'lucide-react';
import { hrmApi } from '@/api';
import { toast } from 'react-hot-toast';

const LeaveManagement = () => {
    const queryClient = useQueryClient();
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [formData, setFormData] = useState({});

    // Queries
    const { data: leaveRequestsData, isLoading } = useQuery({
        queryKey: ['hrm', 'leave-requests'],
        queryFn: () => hrmApi.getLeaveRequests().then(res => res.data)
    });
    const leaveRequests = Array.isArray(leaveRequestsData?.results) ? leaveRequestsData.results : (Array.isArray(leaveRequestsData) ? leaveRequestsData : []);

    const { data: employeesData } = useQuery({
        queryKey: ['hrm', 'employees', 'active'],
        queryFn: () => hrmApi.getEmployees({ is_active: true }).then(res => res.data)
    });
    const employees = Array.isArray(employeesData?.results) ? employeesData.results : (Array.isArray(employeesData) ? employeesData : []);

    const { data: typesData } = useQuery({
        queryKey: ['hrm', 'leave-types'],
        queryFn: () => hrmApi.getLeaveTypes().then(res => res.data)
    });
    const leaveTypes = Array.isArray(typesData?.results) ? typesData.results : (Array.isArray(typesData) ? typesData : []);

    // Mutations
    const submitMutation = useMutation({
        mutationFn: hrmApi.createLeaveRequest,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'leave-requests']);
            toast.success('Leave request submitted');
            setIsRequestModalOpen(false);
        }
    });

    const approveMutation = useMutation({
        mutationFn: ({ id, status }) => hrmApi.approveLeaveRequest(id, { status }),
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'leave-requests']);
            toast.success('Request updated');
        }
    });

    const RequestCard = ({ request }) => (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
                <div className="flex gap-3 items-center">
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <User size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900">{request.employee_name}</h4>
                        <p className="text-xs text-gray-500">{request.leave_type_name}</p>
                    </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest
                    ${request.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        request.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-rose-100 text-rose-700'}
                `}>
                    {request.status}
                </span>
            </div>

            <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                    <Calendar size={16} className="text-gray-400" />
                    {request.from_date} to {request.to_date}
                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-lg text-gray-500">
                        {request.days} Days
                    </span>
                </div>
                <p className="text-sm text-gray-500 italic bg-gray-50/50 p-3 rounded-xl border border-dashed border-gray-100">
                    "{request.reason}"
                </p>
            </div>

            {request.status === 'pending' && (
                <div className="flex gap-2">
                    <button
                        onClick={() => approveMutation.mutate({ id: request.id, status: 'approved' })}
                        className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-all text-sm shadow-sm"
                    >
                        <CheckCircle size={16} /> Approve
                    </button>
                    <button
                        onClick={() => approveMutation.mutate({ id: request.id, status: 'rejected' })}
                        className="flex-1 flex items-center justify-center gap-2 bg-white border border-rose-200 text-rose-600 py-2.5 rounded-xl font-bold hover:bg-rose-50 transition-all text-sm"
                    >
                        <XCircle size={16} /> Reject
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="p-8 space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Leave Management</h1>
                    <p className="text-gray-500 mt-1">Review leave requests and manage employee time-off.</p>
                </div>
                <button
                    onClick={() => setIsRequestModalOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-md"
                >
                    <Plus size={20} />
                    Submit Request
                </button>
            </div>

            {/* Leave Balances Summary (Mockups for now) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Annual Leave', allocated: 22, used: 12, color: 'text-emerald-600', bg: 'bg-emerald-500' },
                    { label: 'Sick Leave', allocated: 10, used: 2, color: 'text-rose-600', bg: 'bg-rose-500' },
                    { label: 'Casual Leave', allocated: 8, used: 5, color: 'text-indigo-600', bg: 'bg-indigo-500' },
                ].map((l, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-gray-900">{l.label}</h3>
                            <span className={`text-xs font-bold ${l.color}`}>Remaining: {l.allocated - l.used}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full mb-2">
                            <div
                                className={`h-full rounded-full ${l.bg}`}
                                style={{ width: `${(l.used / l.allocated) * 100}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            <span>Used: {l.used}</span>
                            <span>Total: {l.allocated}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pending Requests Queue */}
            <div className="space-y-4">
                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <Clock size={20} className="text-indigo-600" />
                    Approval Queue
                </h2>
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                        {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-100 rounded-2xl" />)}
                    </div>
                ) : leaveRequests.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {leaveRequests.map(req => (
                            <RequestCard key={req.id} request={req} />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 text-gray-400">
                        <Info size={48} className="mb-4 opacity-20" />
                        <p className="text-lg font-medium">All caught up!</p>
                        <p className="text-sm italic">No pending leave requests in the queue.</p>
                    </div>
                )}
            </div>

            {/* Request Modal */}
            {isRequestModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-2xl font-black text-gray-900">Submit Leave Request</h3>
                                <button onClick={() => setIsRequestModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={24} className="text-gray-400" />
                                </button>
                            </div>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                submitMutation.mutate(formData);
                            }} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</label>
                                    <select
                                        required
                                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                        value={formData.employee || ''}
                                        onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
                                    >
                                        <option value="">Select Employee</option>
                                        {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Leave Type</label>
                                    <select
                                        required
                                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                        value={formData.leave_type || ''}
                                        onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
                                    >
                                        <option value="">Select Type</option>
                                        {leaveTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">From Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900"
                                            value={formData.from_date || ''}
                                            onChange={(e) => setFormData({ ...formData, from_date: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">To Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900"
                                            value={formData.to_date || ''}
                                            onChange={(e) => setFormData({ ...formData, to_date: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Reason</label>
                                    <textarea
                                        required
                                        rows="3"
                                        className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100 placeholder:text-gray-300"
                                        placeholder="Brief explanation..."
                                        value={formData.reason || ''}
                                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitMutation.isPending}
                                    className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    <Send size={18} />
                                    {submitMutation.isPending ? 'Sending...' : 'Submit Request'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeaveManagement;

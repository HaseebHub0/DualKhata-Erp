import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus, Search, Filter,
    MoreHorizontal, Mail, Phone,
    MapPin, Building2, UserPlus,
    LayoutGrid, List, ChevronRight,
    Edit3, Trash2
} from 'lucide-react';
import { hrmApi } from '@/api';
import { toast } from 'react-hot-toast';
import EmployeeForm from './EmployeeForm';
import EmployeeProfile from './EmployeeProfile';

const EmployeeManagement = () => {
    const queryClient = useQueryClient();
    const [viewMode, setViewMode] = useState('grid'); // grid or list
    const [searchTerm, setSearchTerm] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

    const { data: employeesData, isLoading } = useQuery({
        queryKey: ['hrm', 'employees'],
        queryFn: () => hrmApi.getEmployees().then(res => res.data)
    });
    const employees = Array.isArray(employeesData?.results) ? employeesData.results : (Array.isArray(employeesData) ? employeesData : []);

    const deleteMutation = useMutation({
        mutationFn: hrmApi.deleteEmployee,
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'employees']);
            toast.success('Employee deleted');
        },
        onError: () => toast.error('Error deleting employee')
    });

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this employee? This action is usually reversible via backend but will hide them from the directory.')) {
            deleteMutation.mutate(id);
        }
    };

    const EmployeeCard = ({ emp }) => (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden">
            <div className="h-2 bg-indigo-600 w-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div className="h-16 w-16 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100">
                        {emp.profile_photo ? (
                            <img src={emp.profile_photo} alt={emp.full_name} className="h-full w-full object-cover rounded-2xl" />
                        ) : (
                            <div className="text-2xl font-bold text-indigo-600">{emp.full_name[0]}</div>
                        )}
                    </div>
                    <button
                        onClick={() => {
                            setSelectedEmployeeId(emp.id);
                            setIsFormOpen(true);
                        }}
                        className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                    >
                        <Edit3 size={18} />
                    </button>
                    <button
                        onClick={() => handleDelete(emp.id)}
                        className="p-2 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>

                <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    {emp.full_name}
                </h3>
                <p className="text-sm font-medium text-gray-500 mb-4">{emp.designation_name}</p>

                <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5 text-xs text-gray-500">
                        <div className="bg-gray-50 p-1.5 rounded-lg"><Building2 size={14} /></div>
                        {emp.department_name}
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-gray-500">
                        <div className="bg-gray-50 p-1.5 rounded-lg"><Mail size={14} /></div>
                        {emp.email}
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-gray-500">
                        <div className="bg-gray-50 p-1.5 rounded-lg"><Phone size={14} /></div>
                        {emp.phone}
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        ID: {emp.emp_id}
                    </span>
                    <button
                        onClick={() => {
                            setSelectedEmployeeId(emp.id);
                            setIsProfileOpen(true);
                        }}
                        className="flex items-center gap-1 text-sm font-bold text-indigo-600 hover:gap-2 transition-all"
                    >
                        Profile <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-8 space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Employee Directory</h1>
                    <p className="text-gray-500 mt-1">Manage your workforce, roles, and profiles.</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex bg-white rounded-xl border border-gray-200 p-1 shadow-sm overflow-hidden">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <LayoutGrid size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <List size={20} />
                        </button>
                    </div>
                    <button
                        onClick={() => {
                            setSelectedEmployeeId(null);
                            setIsFormOpen(true);
                        }}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-md active:scale-95"
                    >
                        <UserPlus size={20} />
                        Add New Employee
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, ID, or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    />
                </div>
                <button className="flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all">
                    <Filter size={18} />
                    Filter
                </button>
            </div>

            {/* Grid View */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-64 bg-gray-100 rounded-2xl" />
                    ))}
                </div>
            ) : employees.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {employees.map(emp => (
                        <EmployeeCard key={emp.id} emp={emp} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <UserPlus size={64} className="mb-4 opacity-20" />
                    <p className="text-xl font-medium">No employees found.</p>
                    <p className="text-sm italic">Start by adding your first employee.</p>
                </div>
            )}

            {isFormOpen && (
                <EmployeeForm
                    employeeId={selectedEmployeeId}
                    onClose={() => setIsFormOpen(false)}
                />
            )}

            {isProfileOpen && (
                <EmployeeProfile
                    employeeId={selectedEmployeeId}
                    onClose={() => setIsProfileOpen(false)}
                    onEdit={(id) => {
                        setIsProfileOpen(false);
                        setSelectedEmployeeId(id);
                        setIsFormOpen(true);
                    }}
                />
            )}
        </div>
    );
};

export default EmployeeManagement;

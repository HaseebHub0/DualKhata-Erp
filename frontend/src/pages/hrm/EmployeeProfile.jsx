import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    X, User, Briefcase, Mail, Phone,
    MapPin, Calendar, CreditCard,
    Smartphone, Building2, Edit3,
    ArrowLeft
} from 'lucide-react';
import { hrmApi } from '@/api';

const EmployeeProfile = ({ employeeId, onClose, onEdit }) => {
    const { data: employee, isLoading } = useQuery({
        queryKey: ['hrm', 'employees', employeeId],
        queryFn: () => hrmApi.getEmployee(employeeId).then(res => res.data),
        enabled: !!employeeId
    });

    if (isLoading) return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center gap-4">
                <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="font-bold text-gray-900 uppercase tracking-widest text-xs">Loading Profile...</p>
            </div>
        </div>
    );

    if (!employee) return null;

    const Section = ({ title, icon: Icon, children }) => (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                    <Icon size={18} />
                </div>
                <h3 className="font-black text-gray-900 uppercase text-xs tracking-widest">{title}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                {children}
            </div>
        </div>
    );

    const InfoItem = ({ label, value, icon: Icon }) => (
        <div className="space-y-1">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</p>
            <div className="flex items-center gap-2 group">
                {Icon && <Icon size={14} className="text-gray-400 group-hover:text-indigo-600 transition-colors" />}
                <p className="font-bold text-gray-900 break-all">{value || '---'}</p>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md z-50 flex justify-end">
            <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-50 rounded-xl transition-all text-gray-400 hover:text-gray-900"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div className="flex gap-2">
                        <button
                            onClick={() => onEdit(employee.id)}
                            className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-all font-bold text-xs uppercase tracking-widest"
                        >
                            <Edit3 size={16} /> Edit
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-50 rounded-xl transition-all text-gray-400 hover:text-gray-900"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                    {/* Intro Section */}
                    <div className="flex items-center gap-6">
                        <div className="h-24 w-24 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-4xl font-black shadow-xl shadow-indigo-100 border-4 border-white overflow-hidden">
                            {employee.profile_photo ? (
                                <img src={employee.profile_photo} alt={employee.full_name} className="h-full w-full object-cover" />
                            ) : (
                                employee.full_name[0]
                            )}
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-2">{employee.full_name}</h1>
                            <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
                                <Briefcase size={16} />
                                {employee.designation_name} • {employee.department_name}
                            </div>
                            <span className="inline-block mt-3 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                                {employee.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>

                    {/* Personal Info */}
                    <Section title="Personal Details" icon={User}>
                        <InfoItem label="Full Name" value={employee.full_name} />
                        <InfoItem label="Father Name" value={employee.father_name} />
                        <InfoItem label="CNIC" value={employee.cnic} />
                        <InfoItem label="Employee ID" value={employee.emp_id} />
                    </Section>

                    {/* Contact Info */}
                    <Section title="Contact Information" icon={Smartphone}>
                        <InfoItem label="Phone Number" value={employee.phone} icon={Phone} />
                        <InfoItem label="Email Address" value={employee.email} icon={Mail} />
                        <InfoItem label="Emergency Contact" value={employee.emergency_contact} />
                        <InfoItem label="Emergency Phone" value={employee.emergency_phone} icon={Phone} />
                        <div className="col-span-full">
                            <InfoItem label="Current Address" value={employee.address} icon={MapPin} />
                        </div>
                    </Section>

                    {/* Job Info */}
                    <Section title="Employment Details" icon={Briefcase}>
                        <InfoItem label="Department" value={employee.department_name} icon={Building2} />
                        <InfoItem label="Designation" value={employee.designation_name} icon={Briefcase} />
                        <InfoItem label="Join Date" value={employee.join_date} icon={Calendar} />
                        <InfoItem label="Employment Type" value={employee.employment_type} />
                    </Section>

                    {/* Financial Info */}
                    <Section title="Salary & Bank" icon={CreditCard}>
                        <InfoItem label="Basic Salary" value={`Rs. ${employee.basic_salary}`} icon={CreditCard} />
                        <InfoItem label="Salary Type" value={employee.salary_type} />
                        <InfoItem label="Bank Name" value={employee.bank_name} />
                        <InfoItem label="Account Number" value={employee.bank_account} />
                    </Section>
                </div>
            </div>
        </div>
    );
};

export default EmployeeProfile;

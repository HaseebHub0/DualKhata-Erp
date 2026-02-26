import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    X, User, Briefcase,
    CreditCard, MapPin,
    Smartphone, Mail, Save
} from 'lucide-react';
import { hrmApi } from '@/api';
import { toast } from 'react-hot-toast';

const EmployeeForm = ({ employeeId, onClose }) => {
    const queryClient = useQueryClient();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        full_name: '', father_name: '', cnic: '',
        phone: '', email: '', department: '',
        designation: '', join_date: new Date().toISOString().split('T')[0],
        employment_type: 'permanent', salary_type: 'monthly',
        basic_salary: '', bank_account: '', bank_name: '',
        address: '', emergency_contact: '', emergency_phone: ''
    });

    // Fetch employee data if editing
    useQuery({
        queryKey: ['hrm', 'employees', employeeId],
        queryFn: () => hrmApi.getEmployee(employeeId).then(res => res.data),
        enabled: !!employeeId,
        onSuccess: (data) => setFormData(data)
    });

    const { data: deptsData } = useQuery({
        queryKey: ['hrm', 'departments'],
        queryFn: () => hrmApi.getDepartments().then(res => res.data)
    });
    const departments = Array.isArray(deptsData?.results) ? deptsData.results : (Array.isArray(deptsData) ? deptsData : []);

    const { data: desigsData } = useQuery({
        queryKey: ['hrm', 'designations'],
        queryFn: () => hrmApi.getDesignations().then(res => res.data)
    });
    const designations = Array.isArray(desigsData?.results) ? desigsData.results : (Array.isArray(desigsData) ? desigsData : []);

    const mutation = useMutation({
        mutationFn: (data) => employeeId
            ? hrmApi.updateEmployee(employeeId, data)
            : hrmApi.createEmployee(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['hrm', 'employees']);
            toast.success(employeeId ? 'Employee updated' : 'Employee added');
            onClose();
        },
        onError: (err) => {
            toast.error(err.response?.data?.cnic?.[0] || 'Error saving employee');
        }
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        mutation.mutate(formData);
    };

    return (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                            {employeeId ? 'Edit Profile' : 'New Onboarding'}
                        </h2>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">HRM Module / Employees</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="overflow-y-auto p-8 space-y-10">
                    {/* Section 1: Basic Info */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                <User size={18} />
                            </div>
                            <h3 className="font-black text-gray-900 uppercase text-sm tracking-widest">Personal Details</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name</label>
                                <input name="full_name" required value={formData.full_name} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex justify-between">
                                    <span>Father Name</span>
                                    <span className="text-gray-300 italic lowercase">optional</span>
                                </label>
                                <input name="father_name" value={formData.father_name} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</label>
                                <input name="phone" required value={formData.phone} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">CNIC (Pakistani)</label>
                                <input name="cnic" required placeholder="XXXXX-XXXXXXX-X" value={formData.cnic} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2 lg:col-span-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</label>
                                <input name="email" type="email" required value={formData.email} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2 lg:col-span-3">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex justify-between">
                                    <span>Residential Address</span>
                                    <span className="text-gray-300 italic lowercase">optional</span>
                                </label>
                                <textarea name="address" rows="2" value={formData.address} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500 resize-none" />
                            </div>
                        </div>
                    </section>

                    {/* Section 2: Job Info */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-100">
                                <Briefcase size={18} />
                            </div>
                            <h3 className="font-black text-gray-900 uppercase text-sm tracking-widest">Employment & Role</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Department</label>
                                <select name="department" required value={formData.department} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500">
                                    <option value="">Select Department</option>
                                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Designation</label>
                                <select name="designation" required value={formData.designation} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500">
                                    <option value="">Select Role</option>
                                    {designations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Joining Date</label>
                                <input name="join_date" type="date" required value={formData.join_date} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Employment Type</label>
                                <select name="employment_type" value={formData.employment_type} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500">
                                    <option value="permanent">Permanent</option>
                                    <option value="contract">Contract</option>
                                    <option value="part_time">Part-time</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Salary Type</label>
                                <select name="salary_type" value={formData.salary_type} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500">
                                    <option value="monthly">Monthly</option>
                                    <option value="hourly">Hourly</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Section 3: Salary & Bank */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-amber-600 flex items-center justify-center text-white shadow-lg shadow-amber-100">
                                <CreditCard size={18} />
                            </div>
                            <h3 className="font-black text-gray-900 uppercase text-sm tracking-widest">Basic Salary & Banking</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Basic Salary (PKR)</label>
                                <input name="basic_salary" type="number" required value={formData.basic_salary} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex justify-between">
                                    <span>Bank Name</span>
                                    <span className="text-gray-300 italic lowercase">optional</span>
                                </label>
                                <input name="bank_name" value={formData.bank_name} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex justify-between">
                                    <span>Account / IBAN</span>
                                    <span className="text-gray-300 italic lowercase">optional</span>
                                </label>
                                <input name="bank_account" value={formData.bank_account} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Emergency Info */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-rose-600 flex items-center justify-center text-white shadow-lg shadow-rose-100">
                                <Smartphone size={18} />
                            </div>
                            <h3 className="font-black text-gray-900 uppercase text-sm tracking-widest">Emergency Contacts</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex justify-between">
                                    <span>Contact Person</span>
                                    <span className="text-gray-300 italic lowercase">optional</span>
                                </label>
                                <input name="emergency_contact" value={formData.emergency_contact} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex justify-between">
                                    <span>Emergency Phone</span>
                                    <span className="text-gray-300 italic lowercase">optional</span>
                                </label>
                                <input name="emergency_phone" value={formData.emergency_phone} onChange={handleChange} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-semibold text-gray-900 focus:ring-2 focus:ring-indigo-500" />
                            </div>
                        </div>
                    </section>
                </form>

                {/* Footer Actions */}
                <div className="p-6 border-t border-gray-100 flex justify-end gap-4 bg-gray-50/50">
                    <button onClick={onClose} className="px-6 py-3 font-bold text-gray-500 hover:text-gray-900 transition-colors">Cancel</button>
                    <button
                        onClick={handleSubmit}
                        disabled={mutation.isPending}
                        className="bg-indigo-600 text-white px-10 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 flex items-center gap-2"
                    >
                        {mutation.isPending ? 'Saving...' : <><Save size={20} /> Save Employee</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EmployeeForm;
